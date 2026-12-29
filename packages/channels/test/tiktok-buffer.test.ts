import { describe, expect, it, vi } from 'vitest';
import type { DeliverContext, RemoteId } from '@handmake/core';
import { createBufferTiktokAdapter, tiktokViaBuffer } from '../src';

const secrets: Record<string, string> = {
  BUFFER_API_KEY: 'buffer-key',
  BUFFER_TIKTOK_CHANNEL_ID: 'channel1',
};
const video = new Uint8Array(1000).map((_, i) => i % 251);
const op = { kind: 'video' as const, caption: 'Winterschal\n\nOriginalarbeit' };
const context = (overrides: Partial<DeliverContext> = {}): DeliverContext => ({
  settings: { language: 'de' },
  photos: [],
  video,
  idempotencyBase: 'tenant:work:tiktok',
  secrets: { resolve: async (name) => secrets[name] ?? '' },
  ...overrides,
});

const data = (body: unknown) => new Response(JSON.stringify({ data: body }));
const failure = (code: string) =>
  new Response(JSON.stringify({ data: null, errors: [{ message: 'x', extensions: { code } }] }));
const channel = (overrides: object = {}) =>
  data({
    channel: {
      organizationId: 'org1',
      service: 'tiktok',
      isDisconnected: false,
      isLocked: false,
      ...overrides,
    },
  });
const posts = (...nodes: object[]) => data({ posts: { edges: nodes.map((node) => ({ node })) } });
const asset = () =>
  new Response(JSON.stringify({ id: 'asset1', status: 'ready' }), { status: 201 });
const created = () =>
  data({ createPost: { __typename: 'PostActionSuccess', post: { id: 'post1' } } });
const refused = (type: string) =>
  data({ createPost: { __typename: type, message: 'secret text' } });
const status = (value: string) => data({ post: { status: value } });

function fake(responses: Array<Response | Error>, statusChecks = 3) {
  const calls: Array<{ url: string; init: RequestInit; query: string }> = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init: RequestInit = {}) => {
    const body =
      typeof init.body === 'string' ? (JSON.parse(init.body) as { query: string }) : null;
    calls.push({ url: String(url), init, query: /\w+ (\w+)/.exec(body?.query ?? '')?.[1] ?? '' });
    const next = responses.shift();
    if (!next) throw new Error('unexpected request');
    if (next instanceof Error) throw next;
    return next;
  });
  const adapter = createBufferTiktokAdapter({
    fetchImpl: fetchImpl as unknown as typeof fetch,
    sleep: async () => {},
    now: () => new Date('2026-12-29T12:00:00Z'),
    statusChecks,
  });
  const recorded: Array<[number, RemoteId]> = [];
  const progress = (knownIds: RemoteId[] = []) => ({
    startAt: knownIds.length,
    knownIds,
    onDelivered: async (index: number, id: RemoteId) => void recorded.push([index, id]),
  });
  const creates = () => calls.filter(({ query }) => query === 'CreatePost').length;
  return { adapter, calls, creates, progress, recorded, left: responses };
}

describe('tiktokViaBuffer', () => {
  it('needs both secrets', () => {
    expect(tiktokViaBuffer(secrets)).toBe(true);
    expect(tiktokViaBuffer({ ...secrets, BUFFER_TIKTOK_CHANNEL_ID: ' ' })).toBe(false);
    expect(tiktokViaBuffer({})).toBe(false);
  });
});

describe('BufferTiktokAdapter', () => {
  it('uploads the video, publishes it at once and waits until it is sent', async () => {
    const run = fake([channel(), posts(), asset(), created(), status('sending'), status('sent')]);
    expect(await run.adapter.deliver([op], context(), run.progress())).toEqual(['post1']);
    expect(run.recorded).toEqual([[0, 'post1']]);

    const upload = run.calls[2]!;
    expect(upload.url).toBe('https://uploads.buffer.com/uploads');
    expect(upload.init.body).toBe(video);
    expect(upload.init.headers).toMatchObject({
      Authorization: 'Bearer buffer-key',
      'Upload-Length': '1000',
      'Upload-Metadata': `filename ${btoa('video.mp4')},organizationId ${btoa('org1')}`,
    });
    expect(JSON.parse(String(run.calls[3]!.init.body)).variables).toEqual({
      input: {
        channelId: 'channel1',
        text: op.caption,
        schedulingType: 'automatic',
        mode: 'shareNow',
        assets: [{ video: { id: 'asset1' } }],
        metadata: { tiktok: { isAiGenerated: false } },
      },
    });
  });

  it('takes over a post an interrupted attempt left', async () => {
    const run = fake([
      channel(),
      posts({ id: 'other', text: 'Mütze' }, { id: 'left', text: 'Winterschal\nOriginalarbeit ' }),
      status('sent'),
    ]);
    expect(await run.adapter.deliver([op], context(), run.progress())).toEqual(['left']);
    expect(run.recorded).toEqual([[0, 'left']]);
    expect(run.creates()).toBe(0);
    expect(JSON.parse(String(run.calls[1]!.init.body)).variables.input.filter).toEqual({
      channelIds: ['channel1'],
      createdAt: { start: '2026-12-22T12:00:00.000Z' },
    });
  });

  it.each([
    ['a lost answer', new Error('socket hang up')],
    ['a 502', new Response(null, { status: 502 })],
    ['an unexpected error', failure('UNEXPECTED')],
    ['a proxy error', refused('RestProxyError')],
  ])('after %s looks for the post before creating another', async (_name, answer) => {
    const run = fake([
      ...[channel(), posts(), asset(), answer],
      ...[posts({ id: 'post1', text: 'changed', assets: [{ id: 'asset1' }] }), status('sent')],
    ]);
    expect(await run.adapter.deliver([op], context(), run.progress())).toEqual(['post1']);
    expect(run.creates()).toBe(1);
  });

  it('creates again only when Buffer has no such post, then gives up', async () => {
    const lost = () => [new Error('lost'), posts()];
    const run = fake([channel(), posts(), asset(), ...lost(), ...lost(), ...lost()]);
    await expect(run.adapter.deliver([op], context(), run.progress())).rejects.toThrow(
      'did not confirm the post',
    );
    expect(run.creates()).toBe(3);
    expect(run.recorded).toEqual([]);
  });

  it('records a post before it fails, and a rerun only checks it', async () => {
    const run = fake([channel(), posts(), asset(), created(), status('error')]);
    await expect(run.adapter.deliver([op], context(), run.progress())).rejects.toThrow(
      'could not publish the video; check TikTok',
    );
    expect(run.recorded).toEqual([[0, 'post1']]);

    const failed = fake([status('error')]);
    await expect(
      failed.adapter.deliver([op], context(), failed.progress(['post1'])),
    ).rejects.toThrow('could not publish the video');
    const sent = fake([status('sent')]);
    expect(await sent.adapter.deliver([op], context(), sent.progress(['post1']))).toEqual([
      'post1',
    ]);
    expect([failed.creates(), sent.creates()]).toEqual([0, 0]);
  });

  it('does not call a video published while Buffer is still sending it', async () => {
    const run = fake([status('sending'), status('sending')], 2);
    await expect(run.adapter.deliver([op], context(), run.progress(['post1']))).rejects.toThrow(
      'still publishing',
    );
  });

  it.each([
    [[channel({ service: 'youtube' })], 'is not a TikTok channel'],
    [[channel({ isDisconnected: true })], 'lost the TikTok account'],
    [[failure('UNAUTHORIZED')], 'make a new key'],
    [[failure('NOT_FOUND')], 'Buffer request failed (HTTP 200, NOT_FOUND)'],
    [[channel(), posts(), new Response('{}', { status: 403 })], 'assets:write'],
    [[channel(), posts(), new Response('no', { status: 422 })], 'refused the video (HTTP 422)'],
    [[channel(), posts(), asset(), refused('InvalidInputError')], '(InvalidInputError)'],
  ])('names the problem without upstream text (%#)', async (responses, message) => {
    const run = fake(responses);
    const error = await run.adapter
      .deliver([op], context(), run.progress())
      .catch((caught: unknown) => caught as Error);
    expect(error).toMatchObject({ name: 'TiktokAdapterError' });
    expect((error as Error).message).toContain(message);
    expect((error as Error).message).not.toMatch(/secret text|buffer-key/);
    expect(run.recorded).toEqual([]);
    expect(run.left).toEqual([]);
  });

  it('needs the secrets and the work video', async () => {
    const run = fake([]);
    await expect(
      run.adapter.deliver([op], context({ secrets: { resolve: async () => '' } })),
    ).rejects.toThrow('Buffer secrets are empty');
    const { video: _, ...rest } = context();
    await expect(run.adapter.deliver([op], rest)).rejects.toThrow('needs the work video');
    expect(run.calls).toEqual([]);
  });
});
