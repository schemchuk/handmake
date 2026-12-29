import type {
  ChannelAdapter,
  DeliverContext,
  DeliverProgress,
  RemoteId,
  SendOperation,
} from '@handmake/core';
import { renderTiktok, tiktokCapabilities } from './render';

export const tiktokClientKeySecret = 'TIKTOK_CLIENT_KEY';
export const tiktokClientSecretSecret = 'TIKTOK_CLIENT_SECRET';
export const tiktokRefreshTokenSecret = 'TIKTOK_REFRESH_TOKEN';
export const tiktokSecretNames = [
  tiktokClientKeySecret,
  tiktokClientSecretSecret,
  tiktokRefreshTokenSecret,
] as const;

const tokenUrl = 'https://open.tiktokapis.com/v2/oauth/token/';
const publishApi = 'https://open.tiktokapis.com/v2/post/publish';
/** TikTok: one chunk up to 64 MB; larger files in 10 MB chunks, the rest in the last one. */
const singleChunkLimit = 64 * 1024 * 1024;
const chunkSize = 10 * 1024 * 1024;
const inboxStatuses = new Set(['SEND_TO_USER_INBOX', 'PUBLISH_COMPLETE']);

/** Messages are fixed text: tokens, upload URLs and upstream bodies never reach logs. */
export class TiktokAdapterError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TiktokAdapterError';
  }
}

export interface TiktokAdapterOptions {
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  /** Stores a rotated refresh token (GitHub Secret in Actions); required when TikTok rotates. */
  saveRefreshToken?: (token: string) => Promise<void>;
  /** Attempts per API call; default 3. */
  maxAttempts?: number;
  /** Delay between attempts and between status checks; default 10 000 ms. */
  retryDelayMs?: number;
  /** Status checks after the upload; default 12 (about two minutes). */
  statusChecks?: number;
}

class Transient extends Error {}

export function tiktokChunks(size: number): { chunkSize: number; count: number } {
  if (!Number.isInteger(size) || size <= 0) throw new TiktokAdapterError('TikTok video is empty');
  return size <= singleChunkLimit
    ? { chunkSize: size, count: 1 }
    : { chunkSize, count: Math.floor(size / chunkSize) };
}

/**
 * T88: a work video as a draft in the TikTok inbox (Content Posting API,
 * `video.upload`; the sandbox app cannot post directly). The author finishes
 * the post in the TikTok app. The publish id is recorded only once TikTok has
 * the video, so a failed upload is retried and a finished one never repeats.
 */
export class TiktokAdapter implements ChannelAdapter {
  readonly key = 'tiktok';
  readonly capabilities = tiktokCapabilities;
  readonly render = renderTiktok;
  readonly #fetch: typeof fetch;
  readonly #sleep: (ms: number) => Promise<void>;
  readonly #save: ((token: string) => Promise<void>) | undefined;
  readonly #maxAttempts: number;
  readonly #retryDelayMs: number;
  readonly #statusChecks: number;

  constructor(options: TiktokAdapterOptions = {}) {
    this.#fetch = options.fetchImpl ?? fetch;
    this.#sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    this.#save = options.saveRefreshToken;
    this.#maxAttempts = options.maxAttempts ?? 3;
    this.#retryDelayMs = options.retryDelayMs ?? 10_000;
    this.#statusChecks = options.statusChecks ?? 12;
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
    for (const op of ops.slice(start))
      if (op.kind !== 'video' || op.replyToOp !== undefined)
        throw new TiktokAdapterError('TikTok supports only independent video ops');
    if (start >= ops.length) return ids;
    const video = ctx.video;
    if (!video?.length) throw new TiktokAdapterError('TikTok needs the work video');
    const token = await this.#accessToken(ctx);
    for (let index = start; index < ops.length; index++) {
      const { publishId, uploadUrl } = await this.#retry(() => this.#init(token, video.length));
      await this.#upload(uploadUrl, video);
      await this.#waitForInbox(token, publishId);
      ids.push(publishId);
      await progress?.onDelivered(index, publishId);
    }
    return ids;
  }

  async #accessToken(ctx: DeliverContext): Promise<string> {
    const [clientKey, clientSecret, refreshToken] = await Promise.all(
      tiktokSecretNames.map((name) => ctx.secrets.resolve(name)),
    );
    if (!clientKey?.trim() || !clientSecret?.trim() || !refreshToken?.trim())
      throw new TiktokAdapterError('TikTok secrets are empty');
    const response = await this.#retry(() =>
      this.#request(tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_key: clientKey,
          client_secret: clientSecret,
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
        }),
      }),
    );
    const json = (await response.json().catch(() => undefined)) as
      { access_token?: unknown; refresh_token?: unknown; error?: unknown } | undefined;
    if (json?.error === 'invalid_grant')
      throw new TiktokAdapterError(
        'TikTok refresh token revoked or expired; run scripts/tiktok-auth.ts again',
      );
    if (!response.ok || typeof json?.access_token !== 'string' || !json.access_token)
      throw new TiktokAdapterError(`TikTok token refresh failed (HTTP ${response.status})`);
    if (
      typeof json.refresh_token === 'string' &&
      json.refresh_token &&
      json.refresh_token !== refreshToken
    ) {
      if (!this.#save) throw new TiktokAdapterError('TikTok needs a refresh token writer');
      await this.#save(json.refresh_token);
    }
    return json.access_token;
  }

  async #init(token: string, size: number): Promise<{ publishId: string; uploadUrl: string }> {
    const { chunkSize: chunk, count } = tiktokChunks(size);
    const data = await this.#api(token, 'inbox/video/init', {
      source_info: {
        source: 'FILE_UPLOAD',
        video_size: size,
        chunk_size: chunk,
        total_chunk_count: count,
      },
    });
    const publishId = data['publish_id'];
    const uploadUrl = data['upload_url'];
    if (typeof publishId !== 'string' || !/^[\w.~-]{1,200}$/.test(publishId))
      throw new TiktokAdapterError('TikTok returned a malformed publish id');
    let url: URL | undefined;
    try {
      url = new URL(typeof uploadUrl === 'string' ? uploadUrl : '');
    } catch {
      /* Invalid URL. */
    }
    if (url?.protocol !== 'https:')
      throw new TiktokAdapterError('TikTok returned an unexpected upload URL');
    return { publishId, uploadUrl: url.toString() };
  }

  async #upload(uploadUrl: string, video: Uint8Array): Promise<void> {
    const total = video.length;
    const { chunkSize: chunk, count } = tiktokChunks(total);
    for (let index = 0; index < count; index++) {
      const from = index * chunk;
      const to = index === count - 1 ? total : from + chunk;
      await this.#retry(async () => {
        const response = await this.#request(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': 'video/mp4',
            'Content-Range': `bytes ${from}-${to - 1}/${total}`,
          },
          body: video.subarray(from, to),
        });
        if (!response.ok)
          throw new TiktokAdapterError(`TikTok video upload failed (HTTP ${response.status})`);
      });
    }
  }

  /** Waits until the draft is in the inbox; still processing after the checks counts as sent. */
  async #waitForInbox(token: string, publishId: string): Promise<void> {
    for (let check = 0; check < this.#statusChecks; check++) {
      await this.#sleep(this.#retryDelayMs);
      const data = await this.#retry(() =>
        this.#api(token, 'status/fetch', { publish_id: publishId }),
      );
      const status = data['status'];
      if (typeof status === 'string' && inboxStatuses.has(status)) return;
      if (status === 'FAILED') {
        const reason = data['fail_reason'];
        const detail =
          typeof reason === 'string' && /^\w{1,64}$/.test(reason) ? ` (${reason})` : '';
        throw new TiktokAdapterError(`TikTok rejected the video${detail}`);
      }
    }
  }

  async #api(
    token: string,
    endpoint: string,
    body: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const response = await this.#request(`${publishApi}/${endpoint}/`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(body),
    });
    const json = (await response.json().catch(() => undefined)) as
      { data?: unknown; error?: { code?: unknown } } | undefined;
    const code = json?.error?.code;
    if (response.ok && code === 'ok' && json?.data && typeof json.data === 'object')
      return json.data as Record<string, unknown>;
    if (code === 'rate_limit_exceeded') throw new Transient();
    const detail = typeof code === 'string' && /^\w{1,64}$/.test(code) ? `, ${code}` : '';
    throw new TiktokAdapterError(`TikTok ${endpoint} failed (HTTP ${response.status}${detail})`);
  }

  /** Network errors, 429 and 5xx are transient; nothing is ever followed. */
  async #request(url: string, init: RequestInit): Promise<Response> {
    let response: Response;
    try {
      response = await this.#fetch(url, { ...init, redirect: 'manual' });
    } catch {
      throw new Transient();
    }
    if (response.status === 429 || response.status >= 500) throw new Transient();
    if (response.status >= 300 && response.status < 400)
      throw new TiktokAdapterError(
        `TikTok answered with an unexpected redirect (HTTP ${response.status})`,
      );
    return response;
  }

  async #retry<T>(call: () => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await call();
      } catch (error) {
        if (!(error instanceof Transient)) throw error;
        if (attempt >= this.#maxAttempts)
          throw new TiktokAdapterError('TikTok is unreachable or rate limited; retry later');
      }
      await this.#sleep(this.#retryDelayMs);
    }
  }
}

export const createTiktokAdapter = (options: TiktokAdapterOptions = {}): TiktokAdapter =>
  new TiktokAdapter(options);
