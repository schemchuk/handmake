import { describe, expect, it, vi } from 'vitest';
import type { DeliverContext, Post, RemoteId } from '@handmake/core';
import {
  createTiktokAdapter,
  renderTiktok,
  tiktokChunks,
  TiktokAdapterError,
  TiktokRenderError,
} from '../src';

const post: Post = {
  id: '01JBCA1B2C3D4E5F6G7H8J9K0M',
  tenant: 'tenant',
  date: '2026-11-22T00:00:00Z',
  publishAt: 'now',
  type: 'free',
  photos: ['one.jpg'],
  channels: ['tiktok'],
  versions: { de: { provenance: 'human' } },
  texts: { de: 'Winterschal aus Merino\nWeich und warm.\n\n#stricken #handmade' },
};
const secrets: Record<string, string> = {
  TIKTOK_CLIENT_KEY: 'key',
  TIKTOK_CLIENT_SECRET: 'secret',
  TIKTOK_REFRESH_TOKEN: 'refresh-old',
};
const video = new Uint8Array(1000).map((_, i) => i % 251);
const context = (overrides: Partial<DeliverContext> = {}): DeliverContext => ({
  settings: { language: 'de' },
  photos: [],
  video,
  idempotencyBase: 'tenant:work:tiktok',
  secrets: { resolve: async (name) => secrets[name] ?? '' },
  ...overrides,
});
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const ok = (data: unknown) => json({ data, error: { code: 'ok', message: '' } });
const token = (refresh = 'refresh-old') =>
  json({ access_token: 'access', refresh_token: refresh, expires_in: 86400 });
const upload = 'https://open-upload.tiktokapis.com/upload/?upload_id=1';
const init = () => ok({ publish_id: 'v_inbox_file~v2.123', upload_url: upload });
const op = { kind: 'video' as const, caption: 'Winterschal' };

function fake(responses: Array<Response | Error>, save?: (token: string) => Promise<void>) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    const next = responses.shift();
    if (!next) throw new Error('unexpected request');
    if (next instanceof Error) throw next;
    return next;
  });
  const adapter = createTiktokAdapter({
    fetchImpl: fetchImpl as unknown as typeof fetch,
    sleep: async () => {},
    ...(save && { saveRefreshToken: save }),
  });
  return { adapter, calls };
}

describe('renderTiktok', () => {
  it('renders the German text with the label and no link', () => {
    expect(renderTiktok(post, { language: 'de' })).toEqual([
      {
        kind: 'video',
        caption: 'Winterschal aus Merino\nWeich und warm.\n\nOriginalarbeit\n\n#stricken #handmade',
      },
    ]);
  });

  it('skips non-work posts and rejects a missing language or a long caption', () => {
    expect(renderTiktok({ ...post, type: 'announcement' } as Post, { language: 'de' })).toEqual([]);
    expect(() => renderTiktok(post, { language: 'uk' })).toThrow(TiktokRenderError);
    expect(() =>
      renderTiktok({ ...post, texts: { de: 'x'.repeat(2201) } }, { language: 'de' }),
    ).toThrow(TiktokRenderError);
  });
});

describe('tiktokChunks', () => {
  it('sends up to 64 MB in one chunk, larger files in 10 MB chunks', () => {
    expect(tiktokChunks(1000)).toEqual({ chunkSize: 1000, count: 1 });
    expect(tiktokChunks(64 * 1024 * 1024)).toEqual({ chunkSize: 64 * 1024 * 1024, count: 1 });
    expect(tiktokChunks(75 * 1024 * 1024)).toEqual({ chunkSize: 10 * 1024 * 1024, count: 7 });
  });
});

describe('TiktokAdapter', () => {
  it('uploads to the inbox, waits for it and records the publish id', async () => {
    const { adapter, calls } = fake([
      token(),
      init(),
      new Response(null, { status: 201 }),
      ok({ status: 'PROCESSING_UPLOAD' }),
      ok({ status: 'SEND_TO_USER_INBOX' }),
    ]);
    const delivered: Array<[number, RemoteId]> = [];
    const ids = await adapter.deliver([op], context(), {
      startAt: 0,
      knownIds: [],
      onDelivered: async (index, id) => void delivered.push([index, id]),
    });
    expect(ids).toEqual(['v_inbox_file~v2.123']);
    expect(delivered).toEqual([[0, 'v_inbox_file~v2.123']]);
    expect(calls[1]!.url).toBe('https://open.tiktokapis.com/v2/post/publish/inbox/video/init/');
    expect(JSON.parse(String(calls[1]!.init.body))).toEqual({
      source_info: {
        source: 'FILE_UPLOAD',
        video_size: 1000,
        chunk_size: 1000,
        total_chunk_count: 1,
      },
    });
    expect(calls[2]!.url).toBe(upload);
    expect(calls[2]!.init.headers).toMatchObject({ 'Content-Range': 'bytes 0-999/1000' });
    expect((calls[2]!.init.headers as Record<string, string>)['Authorization']).toBeUndefined();
    expect(JSON.parse(String(calls[3]!.init.body))).toEqual({ publish_id: 'v_inbox_file~v2.123' });
  });

  it('stores a rotated refresh token before uploading', async () => {
    const save = vi.fn(async () => {});
    const { adapter } = fake(
      [token('refresh-new'), init(), new Response(null), ok({ status: 'SEND_TO_USER_INBOX' })],
      save,
    );
    await adapter.deliver([op], context());
    expect(save).toHaveBeenCalledWith('refresh-new');
  });

  it('refuses a rotated token without a writer', async () => {
    const { adapter } = fake([token('refresh-new')]);
    await expect(adapter.deliver([op], context())).rejects.toThrow('refresh token writer');
  });

  it('skips a delivered op without any request', async () => {
    const { adapter, calls } = fake([]);
    expect(
      await adapter.deliver([op], context(), {
        startAt: 1,
        knownIds: ['done'],
        onDelivered: async () => {},
      }),
    ).toEqual(['done']);
    expect(calls).toEqual([]);
  });

  it('fails without recording when TikTok rejects the video', async () => {
    const onDelivered = vi.fn(async () => {});
    const { adapter } = fake([
      token(),
      init(),
      new Response(null),
      ok({ status: 'FAILED', fail_reason: 'file_format_check_failed' }),
    ]);
    await expect(
      adapter.deliver([op], context(), { startAt: 0, knownIds: [], onDelivered }),
    ).rejects.toThrow('TikTok rejected the video (file_format_check_failed)');
    expect(onDelivered).not.toHaveBeenCalled();
  });

  it('names a revoked consent and empty secrets', async () => {
    await expect(
      fake([json({ error: 'invalid_grant' }, 400)]).adapter.deliver([op], context()),
    ).rejects.toThrow('tiktok-auth.ts');
    await expect(
      fake([]).adapter.deliver([op], context({ secrets: { resolve: async () => '' } })),
    ).rejects.toThrow(TiktokAdapterError);
  });

  it('retries a 5xx and gives up on API errors with the code only', async () => {
    const { adapter } = fake([
      token(),
      new Response(null, { status: 503 }),
      json({ data: {}, error: { code: 'spam_risk_too_many_pending_share', message: 'x' } }, 403),
    ]);
    await expect(adapter.deliver([op], context())).rejects.toThrow(
      'TikTok inbox/video/init failed (HTTP 403, spam_risk_too_many_pending_share)',
    );
  });

  it('needs the work video', async () => {
    const { adapter } = fake([]);
    const { video: _, ...rest } = context();
    await expect(adapter.deliver([op], rest)).rejects.toThrow('needs the work video');
  });
});
