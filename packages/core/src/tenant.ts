import { parse as parseYaml } from 'yaml';
import { z } from 'zod';

import { showConfigSchema } from './show-config';

/**
 * Tenant config lives in `config/tenants/<id>.yaml` and holds everything
 * about a tenant except secrets: it references secrets *by name* only.
 * This module is the single place that knows which channel keys exist:
 * `knownChannelKeys` is derived from `channelsSchema` below, so the two
 * can never drift apart.
 */

export const tenantConfigError = 'TenantConfigError';

export class TenantConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = tenantConfigError;
  }
}

export const languageCodeSchema = z.string().regex(/^[a-z]{2}$/);

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'time must be HH:MM');

const weekdaySchema = z.enum([
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]);

const timezoneSchema = z.string().superRefine((tz, ctx) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
  } catch {
    ctx.addIssue({ code: 'custom', message: `unknown IANA timezone: ${tz}` });
  }
});

const weeklyMomentSchema = z.object({
  weekday: weekdaySchema,
  time: timeSchema,
});

/**
 * T84: one weekday or a list of them. The single `weekday` form stays valid so
 * a Worker that is not yet redeployed still reads a YAML in either form; both
 * parse to `weekdays`.
 */
const weekdayFields = {
  weekday: weekdaySchema.optional(),
  weekdays: z.array(weekdaySchema).min(1).optional(),
};

type Weekday = z.infer<typeof weekdaySchema>;

const exactlyOneWeekdayField = [
  (value: { weekday?: Weekday; weekdays?: Weekday[] }) =>
    (value.weekday === undefined) !== (value.weekdays === undefined),
  { message: 'give exactly one of weekday or weekdays' },
] as const;

function toWeekdays<R extends { weekday?: Weekday; weekdays?: Weekday[] }>({
  weekday,
  weekdays,
  ...rest
}: R): Omit<R, 'weekday' | 'weekdays'> & { weekdays: Weekday[] } {
  return { ...rest, weekdays: [...new Set(weekdays ?? [weekday!])] };
}

const meetingScheduleSchema = z
  .object({ ...weekdayFields, time: timeSchema, timezone: timezoneSchema })
  .strict()
  .refine(...exactlyOneWeekdayField)
  .transform(toWeekdays);

const weeklyTimesSchema = z
  .object({ ...weekdayFields, time: timeSchema })
  .strict()
  .refine(...exactlyOneWeekdayField)
  .transform(toWeekdays);

/**
 * F42 (T77): a channel that posts later than the others. `minutes` counts
 * from the first dispatch; `nextDayAt` is a wall time on the next local day
 * (tenant timezone). Absent = the channel goes out with the others. In
 * Europe/Berlin a `nextDayAt` in the DST gap (02:00-03:00) goes out an hour
 * later on that one day and a repeated autumn hour uses standard time; keep
 * delayed times outside those hours.
 */
export const channelDelaySchema = z.union([
  z.object({ minutes: z.number().int().min(15).max(1440) }).strict(),
  z.object({ nextDayAt: timeSchema }).strict(),
]);
export type ChannelDelay = z.infer<typeof channelDelaySchema>;

export const channelsSchema = z
  .object({
    telegram: z
      .object({
        // Name of the secret holding the channel's Telegram chat id.
        channelId: z.string(),
        joinUrl: z.url({ protocol: /^https$/ }).optional(),
        delay: channelDelaySchema.optional(),
      })
      .strict()
      .optional(),
    instagram: z
      .object({
        // Which tenant language Instagram posts are written in.
        language: languageCodeSchema,
        delay: channelDelaySchema.optional(),
      })
      .strict()
      .optional(),
    facebook: z
      .object({
        // Which tenant language Facebook Page posts are written in.
        language: languageCodeSchema,
        delay: channelDelaySchema.optional(),
      })
      .strict()
      .optional(),
    threads: z
      .object({ language: languageCodeSchema, delay: channelDelaySchema.optional() })
      .strict()
      .optional(),
    // F43: Shorts for works with a video only; other content never goes here.
    // No delay: the publisher decides per work whether YouTube runs (T78), and a
    // delayed follow-up the bot plans for a skipped channel would never close.
    youtube: z.object({ language: languageCodeSchema }).strict().optional(),
    // T88: work videos as drafts in the TikTok inbox; no delay, as for YouTube.
    tiktok: z.object({ language: languageCodeSchema }).strict().optional(),
    pinterest: z
      .object({
        language: z.literal('de'),
        boardId: z.literal('PINTEREST_BOARD_ID'),
        delay: z.object({ nextDayAt: timeSchema }).strict(),
        sandbox: z.boolean().optional(),
        // Skips Pinterest for new works without removing the channel, so works
        // already approved with it still publish everywhere else.
        paused: z.boolean().optional(),
      })
      .strict()
      .optional(),
  })
  .strict()
  .refine((channels) => Object.keys(channels).length > 0, 'at least one channel must be enabled');

// Derived from channelsSchema — single source of truth for channel keys.
export const knownChannelKeys = Object.keys(channelsSchema.shape);
/** Channels that carry only a work's video: posts, shows and video-less works skip them. */
export const videoOnlyChannelKeys: readonly string[] = ['youtube', 'tiktok'];
export const workOnlyChannelKeys: readonly string[] = [...videoOnlyChannelKeys, 'pinterest'];
export type ChannelKey = keyof typeof channelsSchema.shape;

const repoSvgPathSchema = z
  .string()
  .regex(
    /^(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.svg$/,
    'asset must be a repo-relative SVG path without traversal',
  );

const hexColorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'colour must be #RRGGBB');

// An origin only (scheme + host, no path, no trailing slash), so canonical
// URLs are always `${baseUrl}${path}` (T40).
const baseUrlSchema = z.string().superRefine((value, ctx) => {
  let url: URL | undefined;
  try {
    url = new URL(value);
  } catch {
    // reported below
  }
  if (!url || url.protocol !== 'https:' || url.origin !== value) {
    ctx.addIssue({
      code: 'custom',
      message: 'baseUrl must be an https origin without path or trailing slash',
    });
  }
});

const httpsUrlSchema = z.url({ protocol: /^https$/ });

const makingOfSchema = z
  .object({
    author: z.string().min(1),
    role: z.record(languageCodeSchema, z.string().min(1)),
    repoUrl: httpsUrlSchema,
    contacts: z.array(
      z.discriminatedUnion('kind', [
        z.object({ kind: z.literal('github'), url: httpsUrlSchema }).strict(),
        z.object({ kind: z.literal('linkedin'), url: httpsUrlSchema }).strict(),
        z.object({ kind: z.literal('email'), url: z.url({ protocol: /^mailto$/ }) }).strict(),
      ]),
    ),
    texts: z.record(
      languageCodeSchema,
      z
        .object({
          title: z.string().min(1),
          intro: z.string().min(1),
          steps: z.array(z.string().min(1)).length(4),
          decisions: z.array(z.string().min(1)).length(5),
        })
        .strict(),
    ),
  })
  .strict();

/**
 * Website section (ADR 011, ADR 016). Optional: a tenant may use the bot and
 * channels without a site; the site build refuses a tenant without it.
 * Tenant-agnostic on purpose: colour roles and font names, never brand-
 * specific keys. Per-work accent colours belong to works (T36), not here.
 */
export const siteSchema = z
  .object({
    baseUrl: baseUrlSchema,
    makingOf: makingOfSchema.optional(),
    profiles: z
      .array(
        z
          .object({
            network: z.string().min(1),
            url: httpsUrlSchema,
            lead: z.array(languageCodeSchema).optional(),
          })
          .strict(),
      )
      .min(1)
      .optional(),
    // Served at `/`; every other tenant language under `/<lang>/`.
    defaultLanguage: languageCodeSchema,
    theme: z
      .object({
        wordmark: repoSvgPathSchema.optional(),
        logo: repoSvgPathSchema.optional(),
        mark: repoSvgPathSchema.optional(),
        colors: z
          .object({
            ground: hexColorSchema, // background behind the cloth
            paper: hexColorSchema, // cloth background
            ink: hexColorSchema, // main text
            muted: hexColorSchema, // secondary text, captions, meta
            thread: hexColorSchema, // dividers and decorative lines
          })
          .strict(),
        fonts: z
          .object({
            // Font family names; the site self-hosts the files (no font CDN).
            display: z.string().min(1),
            body: z.string().min(1),
          })
          .strict(),
      })
      .strict(),
    // The circle page. Optional: a blogger tenant has no circle. "When" is
    // rendered from meetingSchedule, never duplicated here.
    circle: z
      .object({
        // Public link to join, e.g. the Telegram channel.
        joinUrl: httpsUrlSchema,
        // One entry per tenant language (checked below).
        texts: z.record(
          languageCodeSchema,
          z
            .object({
              title: z.string().min(1),
              what: z.string().min(1),
              where: z.string().min(1),
            })
            .strict(),
        ),
      })
      .strict()
      .optional(),
    // F35: public link to the participants' discussion group, e.g. the
    // channel's linked Telegram group. Optional: without it the circle page
    // shows no group link. Channel posts never carry it.
    groupUrl: httpsUrlSchema.optional(),
    // Public provider form configuration; subscriber data never passes through our services.
    newsletter: z.object({ formAction: httpsUrlSchema }).strict().optional(),
  })
  .strict();

export type SiteConfig = z.infer<typeof siteSchema>;

export const tenantConfigSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'tenant id must be kebab-case'),
    name: z.string().min(1),
    languages: z.array(languageCodeSchema).min(1),
    channels: channelsSchema,
    // Opt-in only; personal names are forbidden on every other network.
    entryNamePolicy: z.object({ telegram: z.boolean().optional() }).strict().optional(),
    contentStore: z
      .object({
        type: z.enum(['git-repo']),
      })
      .strict(),
    meetingSchedule: meetingScheduleSchema,
    // Whether the poll runs is featureFlags.wotwPoll — a single switch.
    // Times use meetingSchedule.timezone.
    workOfWeek: z
      .object({
        opens: weeklyMomentSchema.strict(),
        closes: weeklyMomentSchema.strict(),
      })
      .strict(),
    // F18: the bot cron announces each meeting and reminds about it. Times
    // use meetingSchedule.timezone; templates are Ukrainian (the author's
    // language) and may use the {weekday}, {date} and {time} placeholders,
    // filled with the announced meeting in meetingSchedule.timezone.
    announcements: z
      .object({
        schedule: z
          .object({
            announcement: weeklyMomentSchema.strict(),
            // T84: a reminder on every listed day, e.g. each meeting day.
            reminder: weeklyTimesSchema,
          })
          .strict(),
        templates: z
          .object({
            announcement: z.string().min(1),
            reminder: z.string().min(1),
          })
          .strict(),
      })
      .strict(),
    ai: z
      .object({
        monthlyTargetEur: z.number().positive(),
        toleranceEur: z.number().nonnegative(),
        translation: z
          .object({
            model: z.string().min(1),
            inputEurPerMillion: z.number().nonnegative(),
            outputEurPerMillion: z.number().nonnegative(),
          })
          .strict(),
      })
      .strict()
      .optional(),
    // F42 release queue. Absent = every kind publishes at once. Times use
    // meetingSchedule.timezone; one slot per local day. A time inside the
    // spring DST gap (02:00-03:00 in Europe/Berlin) goes out an hour later on
    // that one day; keep slots outside it.
    releaseQueue: z
      .object({
        kinds: z.array(z.enum(['post', 'work'])).min(1),
        time: timeSchema,
        overrides: z.partialRecord(weekdaySchema, timeSchema).default({}),
        // Today's slot is taken only when it is at least this far away.
        leadMinutes: z.number().int().nonnegative().default(10),
        // One reminder when a dispatch leaves this many works queued.
        lowQueueReminder: z.number().int().nonnegative().default(1),
      })
      .strict()
      .optional(),
    // Absence disables show generation; existing tenants need no migration.
    shows: showConfigSchema.optional(),
    site: siteSchema.optional(),
    featureFlags: z.record(z.string(), z.boolean()),
    // Commercialization stub — must stay empty for now (spec section 8).
    offerings: z.array(z.never()),
  })
  .strict()
  .superRefine((config, ctx) => {
    if (config.shows && !config.ai) {
      ctx.addIssue({ code: 'custom', path: ['shows'], message: 'shows require an AI budget' });
    }
    const site = config.site;
    if (site && !config.languages.includes(site.defaultLanguage)) {
      ctx.addIssue({
        code: 'custom',
        path: ['site', 'defaultLanguage'],
        message: `site.defaultLanguage "${site.defaultLanguage}" is not in languages [${config.languages.join(', ')}]`,
      });
    }
    if (
      site?.circle &&
      config.channels.telegram?.joinUrl &&
      site.circle.joinUrl !== config.channels.telegram.joinUrl
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['site', 'circle', 'joinUrl'],
        message: 'site.circle.joinUrl must match channels.telegram.joinUrl',
      });
    }
    if (site?.circle) {
      const textLangs = Object.keys(site.circle.texts).sort();
      const tenantLangs = [...config.languages].sort();
      if (textLangs.join(',') !== tenantLangs.join(',')) {
        ctx.addIssue({
          code: 'custom',
          path: ['site', 'circle', 'texts'],
          message: `site.circle.texts must have exactly the tenant languages [${config.languages.join(', ')}], got [${textLangs.join(', ')}]`,
        });
      }
    }
    if (site?.makingOf) {
      for (const field of ['texts', 'role'] as const) {
        if (
          Object.keys(site.makingOf[field]).sort().join(',') !==
          [...config.languages].sort().join(',')
        ) {
          ctx.addIssue({
            code: 'custom',
            path: ['site', 'makingOf', field],
            message: `makingOf.${field} must have exactly the tenant languages`,
          });
        }
      }
    }
    const instagram = config.channels.instagram;
    if (instagram && !config.languages.includes(instagram.language)) {
      ctx.addIssue({
        code: 'custom',
        path: ['channels', 'instagram', 'language'],
        message: `instagram.language "${instagram.language}" is not in languages [${config.languages.join(', ')}]`,
      });
    }
    const threads = config.channels.threads;
    if (threads && !config.languages.includes(threads.language)) {
      ctx.addIssue({
        code: 'custom',
        path: ['channels', 'threads', 'language'],
        message: 'threads.language must be in tenant languages',
      });
    }
    if (config.channels.pinterest && (!config.languages.includes('de') || !config.site)) {
      ctx.addIssue({
        code: 'custom',
        path: ['channels', 'pinterest'],
        message: 'pinterest requires German among tenant languages and a site',
      });
    }
    for (const key of ['youtube', 'tiktok'] as const) {
      const video = config.channels[key];
      if (video && !config.languages.includes(video.language)) {
        ctx.addIssue({
          code: 'custom',
          path: ['channels', key, 'language'],
          message: `${key}.language must be in tenant languages`,
        });
      }
    }
    const facebook = config.channels.facebook;
    if (facebook && !config.languages.includes(facebook.language)) {
      ctx.addIssue({
        code: 'custom',
        path: ['channels', 'facebook', 'language'],
        message: `facebook.language "${facebook.language}" is not in languages [${config.languages.join(', ')}]`,
      });
    }
  });

export type TenantConfig = z.infer<typeof tenantConfigSchema>;
export type WeeklyMoment = z.infer<typeof weeklyMomentSchema>;
/** A time on one or more weekdays (T84): the meeting days, the reminder days. */
export interface WeeklyTimes {
  weekdays: WeeklyMoment['weekday'][];
  time: string;
}
/** The delay of an enabled channel, if it posts later than the others (T77). */
export function channelDelay(config: TenantConfig, channel: string): ChannelDelay | undefined {
  const settings = (config.channels as Record<string, { delay?: ChannelDelay } | undefined>)[
    channel
  ];
  return settings?.delay;
}

/** Display name of a channel key for author notices («Threads: опубліковано»). */
export function channelLabel(channel: string): string {
  if (channel === 'tiktok') return 'TikTok';
  if (channel === 'youtube') return 'YouTube';
  return channel.charAt(0).toUpperCase() + channel.slice(1);
}

export type ReleaseQueueConfig = NonNullable<z.infer<typeof tenantConfigSchema.shape.releaseQueue>>;
export type MeetingSchedule = z.infer<typeof tenantConfigSchema.shape.meetingSchedule>;

/** A value that smells like an actual secret rather than a config value. */
const secretValuePatterns: RegExp[] = [
  // Telegram bot token
  /\b\d{8,12}:[A-Za-z0-9_-]{30,}\b/,
  // AWS access key id
  /\bAKIA[0-9A-Z]{16}\b/,
  // GitHub tokens
  /\bgh[pousr]_[A-Za-z0-9]{30,}\b/,
  // Anthropic / OpenAI-style API keys (sk-, sk-ant-, sk-proj-, ...)
  /\bsk-[A-Za-z0-9_-]{20,}\b/,
  // PEM private key
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

const secretNameKeyPattern = /(token|secret|password|api[_-]?key)/i;
const secretNameValuePattern = /^[A-Z][A-Z0-9_]*$/;

function assertNoSecretValues(node: unknown, path: string): void {
  if (typeof node === 'string') {
    if (secretNameKeyPattern.test(path) && !secretNameValuePattern.test(node)) {
      throw new TenantConfigError(
        `value at "${path}" looks like a secret, not a secret name; ` +
          'store values in GitHub/Worker secrets and reference them by NAME',
      );
    }
    for (const pattern of secretValuePatterns) {
      if (pattern.test(node)) {
        throw new TenantConfigError(
          `value at "${path}" matches a known secret pattern; ` +
            'secrets must never appear in tenant config',
        );
      }
    }
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((item, i) => assertNoSecretValues(item, `${path}[${i}]`));
    return;
  }
  if (node !== null && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      assertNoSecretValues(value, path ? `${path}.${key}` : key);
    }
  }
}

export function parseTenantConfig(yamlText: string): TenantConfig {
  let raw: unknown;
  try {
    raw = parseYaml(yamlText);
  } catch (error) {
    throw new TenantConfigError(`tenant config is not valid YAML: ${(error as Error).message}`);
  }

  assertNoSecretValues(raw, '');

  const result = tenantConfigSchema.safeParse(raw);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.join('.') || '(root)';
    throw new TenantConfigError(
      `invalid tenant config at ${path}: ${issue?.message ?? 'unknown error'}`,
    );
  }
  return result.data;
}
