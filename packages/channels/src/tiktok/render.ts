import { appendAuthenticity } from '../authenticity';
import type { Post, SendOperation } from '@handmake/core';

/** TikTok caption limit (characters); the author pastes it in the app. */
export const tiktokCaptionLimit = 2200;
export const tiktokCapabilities = {
  maxPhotos: 0,
  captionLimit: tiktokCaptionLimit,
  messageLimit: 0,
  polls: false,
  pollMaxOptions: 0,
  pollQuestionLimit: 0,
  pollOptionLimit: 0,
};
export class TiktokRenderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TiktokRenderError';
  }
}
export interface TiktokChannelSettings {
  language: string;
}
export function parseTiktokSettings(value: unknown): TiktokChannelSettings {
  const settings = value as TiktokChannelSettings | undefined;
  if (!settings || typeof settings.language !== 'string' || !/^[a-z]{2}$/.test(settings.language))
    throw new TiktokRenderError('TikTok settings.language must be a 2-letter code');
  return settings;
}

/**
 * T88: one inbox draft per work video. The inbox API takes no caption, so
 * the op's caption is the text the author gets in Telegram to paste. TikTok
 * captions show no links, so the canonical footer is left out.
 */
export function renderTiktok(post: Post, value: unknown): SendOperation[] {
  const { language } = parseTiktokSettings(value);
  if (post.type !== 'free') return [];
  const source = post.texts[language];
  if (source === undefined)
    throw new TiktokRenderError(`TikTok language "${language}" has no text`);
  const text = appendAuthenticity(source.trim(), language, true);
  if (!text) throw new TiktokRenderError('TikTok caption is empty');
  if ([...text].length > tiktokCaptionLimit)
    throw new TiktokRenderError(`TikTok caption must be at most ${tiktokCaptionLimit} characters`);
  return [{ kind: 'video', caption: text }];
}
