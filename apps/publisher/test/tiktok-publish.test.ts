import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

import { createBufferTiktokAdapter, createTiktokAdapter } from '@handmake/channels';
import { ChannelRegistry } from '@handmake/core';
import type { PublishedCallbackBody, WorkPublication } from '@handmake/core';
import { FakeChannelAdapter, FakeNotifier } from '@handmake/core/testing';
import { GitRepoContentStore } from '@handmake/stores';
import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

import { defaultRegistry, runPublish } from '../src/publish';
import { loadTenantConfig } from '../src/tenant-config';
import type { DispatchPayload } from '../src/payload';
import { writeTelegramOnlyTenantConfig } from './helpers/tenant-config';

const exec = promisify(execFile);
const tenantId = 'faden-und-stimmung';
const id = '01JBCA1B2C3D4E5F6G7H8J9K0M';
const work: WorkPublication = {
  date: '2026-11-22T10:00:00Z',
  kind: 'interior',
  collection: 'fixture',
  channels: ['telegram', 'tiktok'],
  videoFileId: 'opaque-video',
  videoPeople: 'none',
  versions: {
    uk: { description: 'Шарф', provenance: 'human' },
    de: { description: 'Winterschal\nWeich und warm. #stricken', provenance: 'human' },
  },
  newCollection: {
    order: 1,
    versions: {
      uk: { title: 'UA', description: 'UA collection', provenance: 'human' },
      de: { title: 'DE', description: 'DE collection', provenance: 'human' },
    },
  },
};
const payload: DispatchPayload = {
  tenantId,
  draftId: id,
  kind: 'work',
  type: 'free',
  fileIds: ['opaque-photo'],
  texts: { uk: 'Шарф', de: 'Winterschal\nWeich und warm. #stricken' },
  provenance: 'human',
  work,
};
const secrets = {
  TIKTOK_CLIENT_KEY: 'key',
  TIKTOK_CLIENT_SECRET: 'secret',
  TIKTOK_REFRESH_TOKEN: 'refresh',
};
const bufferSecrets = { BUFFER_API_KEY: 'key', BUFFER_TIKTOK_CHANNEL_ID: 'channel1' };
const uploadUrl = 'https://open-upload.tiktokapis.com/video/?upload_id=fixture';

let videoBytes: Uint8Array;
let photoBytes: Uint8Array;
let videoDir: string;
let root: string;
let current: DispatchPayload;
let store: GitRepoContentStore;
let logs: string[];
let notifier: FakeNotifier;
const callback = { send: vi.fn(async (_body: PublishedCallbackBody) => {}) };
const git = { commit: vi.fn(async () => true), push: vi.fn(async () => {}) };

beforeAll(async () => {
  videoDir = await mkdtemp(path.join(tmpdir(), 'handmake-tt-video-'));
  const file = path.join(videoDir, 'input.mp4');
  await exec('ffmpeg', [
    ...['-v', 'error', '-f', 'lavfi', '-i', 'color=s=16x16:r=1', '-t', '1'],
    ...['-c:v', 'libx264', '-threads', '1', file],
  ]);
  videoBytes = new Uint8Array(await readFile(file));
  photoBytes = new Uint8Array(
    await readFile(new URL('./fixtures/with-gps-exif.jpg', import.meta.url)),
  );
});
afterAll(async () => {
  await rm(videoDir, { recursive: true, force: true });
});
beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), 'handmake-tt-publish-'));
  const tenants = path.join(root, 'config/tenants');
  await writeTelegramOnlyTenantConfig(tenants);
  const file = path.join(tenants, 'faden-und-stimmung.yaml');
  const raw = await readFile(file, 'utf8');
  await writeFile(file, raw.replace(/^channels:\n/m, 'channels:\n  tiktok:\n    language: de\n'));
  store = new GitRepoContentStore({ rootDir: root });
  current = structuredClone(payload);
  logs = [];
  notifier = new FakeNotifier();
  callback.send.mockClear();
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const ok = (data: unknown) => new Response(JSON.stringify({ data, error: { code: 'ok' } }));
function tiktok(status = 'SEND_TO_USER_INBOX') {
  return vi.fn<typeof fetch>(async (input) => {
    const url = String(input);
    if (url === 'https://open.tiktokapis.com/v2/oauth/token/')
      return new Response(JSON.stringify({ access_token: 'access', refresh_token: 'refresh' }));
    if (url.endsWith('/inbox/video/init/'))
      return ok({ publish_id: 'v_inbox_file~fixture', upload_url: uploadUrl });
    if (url === uploadUrl) return new Response(null, { status: 201 });
    if (url.endsWith('/status/fetch/')) return ok({ status, fail_reason: 'internal' });
    throw new Error(`unexpected ${url}`);
  });
}

async function run(
  options: {
    env?: NodeJS.ProcessEnv;
    fetchImpl?: ReturnType<typeof tiktok>;
    buffer?: boolean;
  } = {},
) {
  const registry = new ChannelRegistry();
  const telegram = new FakeChannelAdapter({
    key: 'telegram',
    renderImpl: () => [{ kind: 'mediaGroup', photoIndexes: [0], caption: 'UA' }],
  });
  registry.register(telegram);
  const fetchImpl = options.fetchImpl ?? tiktok();
  const create = options.buffer ? createBufferTiktokAdapter : createTiktokAdapter;
  registry.register(create({ fetchImpl, sleep: async () => {} }));
  const payloadPath = path.join(root, 'payload.json');
  await writeFile(payloadPath, JSON.stringify(current));
  const result = await runPublish(payloadPath, {
    root,
    env: {
      PUBLISH_CALLBACK_URL: 'https://example.invalid/callback',
      PUBLISH_CALLBACK_SECRET: 'fixture',
      ...(options.env ?? secrets),
    },
    git,
    callback,
    registry,
    mediaSource: { fetchPhoto: async () => photoBytes },
    showMediaSource: { fetchMedia: async () => videoBytes },
    notifier,
    logger: (line) => logs.push(line),
  });
  return { result, telegram, fetchImpl };
}

describe('TikTok inbox drafts (T88)', () => {
  it('uploads a work video once, records the publish id and sends the caption', async () => {
    const { fetchImpl } = await run();
    const uploads = fetchImpl.mock.calls.filter(([url]) => String(url) === uploadUrl);
    expect(uploads).toHaveLength(1);
    expect((uploads[0]![1]!.body as Uint8Array).length).toBe(videoBytes.length);
    expect((await store.readLedger(tenantId, id))?.channels.tiktok).toMatchObject({
      status: 'done',
      remoteIds: ['v_inbox_file~fixture'],
    });
    const caption = notifier.messages.find(
      (message) => message.target === 'author' && message.message.startsWith('TikTok:'),
    );
    expect(caption?.message).toContain('Winterschal\nWeich und warm.');
    expect(callback.send.mock.calls.at(-1)![0].channels).toHaveProperty('tiktok');

    const again = await run();
    expect(again.fetchImpl).not.toHaveBeenCalled();
    expect(again.result.skipped).toContain('tiktok');
  });

  it('leaves TikTok out without secrets, or in Actions without the secret writer', async () => {
    const { fetchImpl, result } = await run({ env: {} });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result.post.channels).toEqual(['telegram']);
    expect(logs).toContain('channel tiktok: skipped (secrets missing)');

    await rm(path.join(root, 'content'), { recursive: true, force: true });
    logs = [];
    const actions = await run({ env: { ...secrets, GITHUB_ACTIONS: 'true' } });
    expect(actions.fetchImpl).not.toHaveBeenCalled();
    expect(logs).toContain('channel tiktok: skipped (secrets missing)');
  });

  it('a TikTok failure still lets the other channels post the video', async () => {
    await expect(run({ fetchImpl: tiktok('FAILED') })).rejects.toThrow(/TikTok rejected/);
    const ledger = await store.readLedger(tenantId, id);
    expect(ledger?.channels.tiktok?.status).toBe('failed');
    expect((await store.readLedger(tenantId, `${id}-video`))?.channels.telegram?.status).toBe(
      'done',
    );
  });
});

describe('TikTok through Buffer (T89)', () => {
  const buffer = (status: string) =>
    vi.fn<typeof fetch>(async (input, init) => {
      if (String(input) === 'https://uploads.buffer.com/uploads')
        return new Response(JSON.stringify({ id: 'asset1', status: 'ready' }), { status: 201 });
      const { query } = JSON.parse(String(init?.body)) as { query: string };
      const data = query.startsWith('query Channel')
        ? { channel: { organizationId: 'org1', service: 'tiktok' } }
        : query.startsWith('query RecentPosts')
          ? { posts: { edges: [] } }
          : query.startsWith('mutation')
            ? { createPost: { __typename: 'PostActionSuccess', post: { id: 'post1' } } }
            : { post: { status } };
      return new Response(JSON.stringify({ data }));
    });
  const creates = (fetchImpl: ReturnType<typeof buffer>) =>
    fetchImpl.mock.calls.filter(([, init]) => String(init?.body).includes('mutation')).length;

  it('publishes without the draft secrets and asks nobody to finish the post', async () => {
    const env = { ...bufferSecrets, GITHUB_ACTIONS: 'true' };
    await run({ env, buffer: true, fetchImpl: buffer('sent') });
    expect((await store.readLedger(tenantId, id))?.channels.tiktok).toMatchObject({
      status: 'done',
      remoteIds: ['post1'],
    });
    expect(notifier.messages.filter(({ message }) => message.startsWith('TikTok:'))).toEqual([]);
  });

  it('a rerun after a failed post checks it and never posts a second one', async () => {
    const env = bufferSecrets;
    const first = buffer('error');
    await expect(run({ env, buffer: true, fetchImpl: first })).rejects.toThrow(/could not publish/);
    expect(creates(first)).toBe(1);
    expect((await store.readLedger(tenantId, id))?.channels.tiktok).toMatchObject({
      status: 'failed',
      remoteIds: ['post1'],
    });
    const second = buffer('sent');
    await run({ env, buffer: true, fetchImpl: second });
    expect(creates(second)).toBe(0);
    expect((await store.readLedger(tenantId, id))?.channels.tiktok?.status).toBe('done');
  });

  it('is wired only when both Buffer secrets exist', async () => {
    const tenant = await loadTenantConfig(tenantId, root);
    const name = (env: NodeJS.ProcessEnv) =>
      defaultRegistry(tenant, env, ['tiktok']).get('tiktok').constructor.name;
    expect(name({ ...secrets, ...bufferSecrets })).toBe('BufferTiktokAdapter');
    expect(name({ ...secrets, BUFFER_API_KEY: 'key' })).toBe('TiktokAdapter');
  });
});
