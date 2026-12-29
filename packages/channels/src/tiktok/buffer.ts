import type {
  ChannelAdapter,
  DeliverContext,
  DeliverProgress,
  RemoteId,
  SendOperation,
} from '@handmake/core';
import { TiktokAdapterError } from './adapter';
import { renderTiktok, tiktokCapabilities } from './render';

export const bufferApiKeySecret = 'BUFFER_API_KEY';
/** Named explicitly: one Buffer account may hold the TikTok of another project too. */
export const bufferTiktokChannelSecret = 'BUFFER_TIKTOK_CHANNEL_ID';
export const bufferTiktokSecretNames = [bufferApiKeySecret, bufferTiktokChannelSecret] as const;

/** T89: with both Buffer secrets TikTok is posted by Buffer, otherwise it gets a draft (T88). */
export const tiktokViaBuffer = (env: Record<string, string | undefined>): boolean =>
  bufferTiktokSecretNames.every((name) => !!env[name]?.trim());

const graphqlUrl = 'https://api.buffer.com';
const uploadUrl = 'https://uploads.buffer.com/uploads';
/** Buffer takes up to 100 MB in one request; work videos stay under 20 MB. */
const uploadLimit = 100 * 1024 * 1024;
/** How far back an earlier attempt of the same work is looked for. */
const lookupWindowMs = 7 * 24 * 60 * 60 * 1000;
const checkByHand = 'check TikTok and https://publish.buffer.com before posting by hand';

const channelQuery = `query Channel($id: ChannelId!) {
  channel(input: { id: $id }) { organizationId service isDisconnected isLocked }
}`;
const recentPostsQuery = `query RecentPosts($input: PostsInput!) {
  posts(first: 50, input: $input) { edges { node { id text assets { id } } } }
}`;
const createPostMutation = `mutation CreatePost($input: CreatePostInput!) {
  createPost(input: $input) {
    __typename
    ... on PostActionSuccess { post { id } }
    ... on MutationError { message }
  }
}`;
const postQuery = `query Post($id: PostId!) { post(input: { id: $id }) { status } }`;

export interface BufferTiktokAdapterOptions {
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => Date;
  /** Attempts per request; default 3. */
  maxAttempts?: number;
  /** Delay between attempts and between status checks; default 15 000 ms. */
  retryDelayMs?: number;
  /** Status checks after the post is created; default 20 (about five minutes). */
  statusChecks?: number;
}

/** The request may or may not have reached Buffer. */
class Unclear extends Error {}

type Json = Record<string, unknown>;
const record = (value: unknown): Json =>
  value && typeof value === 'object' ? (value as Json) : {};
const sameText = (a: unknown, b: string) =>
  typeof a === 'string' && a.replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim();

/**
 * T89: a work video published on TikTok by Buffer, nobody finishes it by hand.
 * Never twice: the post id is recorded as soon as Buffer has the post, a known
 * post is only checked again, and before every create call Buffer is asked for
 * a post an earlier attempt may have left. A post Buffer calls failed is never
 * sent again: Buffer has reported published posts as failed.
 */
export class BufferTiktokAdapter implements ChannelAdapter {
  readonly key = 'tiktok';
  readonly capabilities = tiktokCapabilities;
  readonly render = renderTiktok;
  readonly #fetch: typeof fetch;
  readonly #sleep: (ms: number) => Promise<void>;
  readonly #now: () => Date;
  readonly #maxAttempts: number;
  readonly #retryDelayMs: number;
  readonly #statusChecks: number;

  constructor(options: BufferTiktokAdapterOptions = {}) {
    this.#fetch = options.fetchImpl ?? fetch;
    this.#sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    this.#now = options.now ?? (() => new Date());
    this.#maxAttempts = options.maxAttempts ?? 3;
    this.#retryDelayMs = options.retryDelayMs ?? 15_000;
    this.#statusChecks = options.statusChecks ?? 20;
  }

  async deliver(
    ops: SendOperation[],
    ctx: DeliverContext,
    progress?: DeliverProgress,
  ): Promise<RemoteId[]> {
    const start = progress?.startAt ?? 0;
    const ids = [...(progress?.knownIds ?? [])];
    if (!Number.isInteger(start) || start < 0 || start > ops.length || ids.length !== start)
      throw new TiktokAdapterError('invalid TikTok delivery progress');
    const [key, channelId] = await Promise.all(
      bufferTiktokSecretNames.map((name) => ctx.secrets.resolve(name)),
    );
    if (!key?.trim() || !channelId?.trim())
      throw new TiktokAdapterError('Buffer secrets are empty');
    for (const id of ids) await this.#waitUntilSent(key, String(id));
    for (let index = start; index < ops.length; index++) {
      const op = ops[index]!;
      if (op.kind !== 'video' || op.replyToOp !== undefined || !op.caption)
        throw new TiktokAdapterError('TikTok supports only independent video ops with a caption');
      if (!ctx.video?.length) throw new TiktokAdapterError('TikTok needs the work video');
      const id = await this.#publish(key, channelId, op.caption, ctx.video);
      ids.push(id);
      await progress?.onDelivered(index, id);
      await this.#waitUntilSent(key, id);
    }
    return ids;
  }

  async #publish(key: string, channelId: string, text: string, video: Uint8Array) {
    const organizationId = await this.#organization(key, channelId);
    const earlier = await this.#find(key, organizationId, channelId, text);
    if (earlier) return earlier;
    const assetId = await this.#retry(() => this.#upload(key, organizationId, video));
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.#create(key, channelId, text, assetId);
      } catch (error) {
        if (!(error instanceof Unclear)) throw error;
      }
      await this.#sleep(this.#retryDelayMs);
      const created = await this.#find(key, organizationId, channelId, text, assetId);
      if (created) return created;
      if (attempt >= this.#maxAttempts)
        throw new TiktokAdapterError(`Buffer did not confirm the post; ${checkByHand}`);
    }
  }

  async #organization(key: string, channelId: string): Promise<string> {
    const data = await this.#retry(() => this.#graphql(key, channelQuery, { id: channelId }));
    const channel = record(data['channel']);
    if (channel['service'] !== 'tiktok')
      throw new TiktokAdapterError(`${bufferTiktokChannelSecret} is not a TikTok channel`);
    if (channel['isDisconnected'] || channel['isLocked'])
      throw new TiktokAdapterError(
        'Buffer lost the TikTok account; reconnect it at https://publish.buffer.com/settings/channels',
      );
    return this.#id(channel['organizationId']);
  }

  async #find(
    key: string,
    organizationId: string,
    channelId: string,
    text: string,
    assetId?: string,
  ): Promise<string | undefined> {
    const since = new Date(this.#now().getTime() - lookupWindowMs).toISOString();
    const data = await this.#retry(() =>
      this.#graphql(key, recentPostsQuery, {
        input: {
          organizationId,
          filter: { channelIds: [channelId], createdAt: { start: since } },
          sort: [{ field: 'createdAt', direction: 'desc' }],
        },
      }),
    );
    const edges = record(data['posts'])['edges'];
    const post = (Array.isArray(edges) ? edges : [])
      .map((edge) => record(record(edge)['node']))
      .find(
        ({ text: posted, assets }) =>
          sameText(posted, text) ||
          (assetId !== undefined &&
            Array.isArray(assets) &&
            assets.some((asset) => record(asset)['id'] === assetId)),
      );
    return post && this.#id(post['id']);
  }

  async #upload(key: string, organizationId: string, video: Uint8Array): Promise<string> {
    if (video.length > uploadLimit) throw new TiktokAdapterError('TikTok video is over 100 MB');
    const base64 = (value: string) => Buffer.from(value).toString('base64');
    const response = await this.#request(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Tus-Resumable': '1.0.0',
        'Content-Type': 'application/offset+octet-stream',
        'Upload-Length': String(video.length),
        'Upload-Metadata': `filename ${base64('video.mp4')},organizationId ${base64(organizationId)}`,
      },
      body: video as Uint8Array<ArrayBuffer>,
    });
    if (response.status === 403)
      throw new TiktokAdapterError(`${bufferApiKeySecret} lacks the assets:write scope`);
    const asset = record(await response.json().catch(() => undefined));
    if (response.status !== 201 || asset['status'] !== 'ready')
      throw new TiktokAdapterError(`Buffer refused the video (HTTP ${response.status})`);
    return this.#id(asset['id']);
  }

  async #create(key: string, channelId: string, text: string, assetId: string): Promise<string> {
    const data = await this.#graphql(key, createPostMutation, {
      input: {
        channelId,
        text,
        schedulingType: 'automatic',
        mode: 'shareNow',
        assets: [{ video: { id: assetId } }],
        // Work videos are the author's own footage (provenance human).
        metadata: { tiktok: { isAiGenerated: false } },
      },
    });
    const result = record(data['createPost']);
    const type = result['__typename'];
    if (type === 'PostActionSuccess') return this.#id(record(result['post'])['id']);
    if (type === 'UnexpectedError' || type === 'RestProxyError') throw new Unclear();
    const detail = typeof type === 'string' && /^\w{1,64}$/.test(type) ? ` (${type})` : '';
    throw new TiktokAdapterError(`Buffer refused the post${detail}`);
  }

  async #waitUntilSent(key: string, id: string): Promise<void> {
    for (let check = 0; check < this.#statusChecks; check++) {
      if (check) await this.#sleep(this.#retryDelayMs);
      const data = await this.#retry(() => this.#graphql(key, postQuery, { id }));
      const status = record(data['post'])['status'];
      if (status === 'sent') return;
      if (status !== 'sending' && status !== 'scheduled')
        throw new TiktokAdapterError(`Buffer could not publish the video; ${checkByHand}`);
    }
    throw new TiktokAdapterError(`Buffer is still publishing the video; ${checkByHand}`);
  }

  /** GraphQL answers HTTP 200 for its own errors; only their fixed codes are reported. */
  async #graphql(key: string, query: string, variables: Json): Promise<Json> {
    const response = await this.#request(graphqlUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    const body = record(await response.json().catch(() => undefined));
    const errors = Array.isArray(body['errors']) ? body['errors'] : [];
    const code = errors.length ? record(record(errors[0])['extensions'])['code'] : undefined;
    if (code === 'UNEXPECTED' || code === 'RATE_LIMIT_EXCEEDED') throw new Unclear();
    if (response.status === 401 || code === 'UNAUTHORIZED')
      throw new TiktokAdapterError(
        `Buffer rejected ${bufferApiKeySecret}; make a new key at https://publish.buffer.com/settings/api`,
      );
    if (!response.ok || errors.length || !body['data']) {
      const detail = typeof code === 'string' && /^\w{1,64}$/.test(code) ? `, ${code}` : '';
      throw new TiktokAdapterError(`Buffer request failed (HTTP ${response.status}${detail})`);
    }
    return record(body['data']);
  }

  #id(value: unknown): string {
    if (typeof value !== 'string' || !/^[\w-]{1,100}$/.test(value))
      throw new TiktokAdapterError('Buffer returned a malformed id');
    return value;
  }

  async #request(url: string, init: RequestInit): Promise<Response> {
    let response: Response;
    try {
      response = await this.#fetch(url, { ...init, redirect: 'manual' });
    } catch {
      throw new Unclear();
    }
    if (response.status === 429 || response.status >= 500) throw new Unclear();
    return response;
  }

  /** Only for reads and for the upload: a second copy of a file is not a second post. */
  async #retry<T>(call: () => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await call();
      } catch (error) {
        if (!(error instanceof Unclear)) throw error;
        if (attempt >= this.#maxAttempts)
          throw new TiktokAdapterError('Buffer is unreachable or rate limited; retry later');
      }
      await this.#sleep(this.#retryDelayMs);
    }
  }
}

export const createBufferTiktokAdapter = (
  options: BufferTiktokAdapterOptions = {},
): BufferTiktokAdapter => new BufferTiktokAdapter(options);
