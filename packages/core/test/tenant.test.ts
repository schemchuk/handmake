import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  parseTenantConfig,
  channelDelay,
  channelLabel,
  channelsSchema,
  knownChannelKeys,
  TenantConfigError,
  siteSchema,
} from '../src/tenant';

const realConfigPath = join(import.meta.dirname, '../../../config/tenants/faden-und-stimmung.yaml');
const realConfig = () => readFileSync(realConfigPath, 'utf8');

const secondTenant = `
id: woll-und-ton
name: Woll und Ton
languages: [de]
channels:
  telegram:
    channelId: WOLL_TELEGRAM_CHANNEL_ID
  instagram:
    language: de
contentStore:
  type: git-repo
meetingSchedule:
  weekday: tuesday
  time: '18:30'
  timezone: Europe/Berlin
workOfWeek:
  opens:
    weekday: monday
    time: '09:00'
  closes:
    weekday: tuesday
    time: '12:00'
announcements:
  schedule:
    announcement:
      weekday: monday
      time: '09:00'
    reminder:
      weekday: tuesday
      time: '17:00'
  templates:
    announcement: 'Treff am {weekday}, {date} um {time}.'
    reminder: 'Heute um {time}: Treff!'
featureFlags:
  translation: false
  wotwPoll: true
offerings: []
`;

describe('parseTenantConfig', () => {
  it('allows an absent subscription URL and rejects non-HTTPS URLs', () => {
    expect(channelsSchema.parse({ telegram: { channelId: 'CHAT' } }).telegram).toEqual({
      channelId: 'CHAT',
    });
    for (const joinUrl of ['invalid', 'http://example.invalid', 'javascript:alert(1)']) {
      expect(channelsSchema.safeParse({ telegram: { channelId: 'CHAT', joinUrl } }).success).toBe(
        false,
      );
    }
  });

  it('accepts a channel delay in minutes or as next-day wall time (T77)', () => {
    const config = parseTenantConfig(realConfig());
    expect(channelDelay(config, 'threads')).toEqual({ minutes: 90 });
    expect(channelDelay(config, 'telegram')).toBeUndefined();
    expect(channelDelay(config, 'pinterest')).toEqual({ nextDayAt: '09:00' });
    expect(config.channels.pinterest?.sandbox).toBe(true);
    expect(channelLabel('threads')).toBe('Threads');
    const threads = (delay: unknown) =>
      channelsSchema.safeParse({ threads: { language: 'de', delay } }).success;
    expect(threads({ nextDayAt: '09:00' })).toBe(true);
    for (const bad of [
      { minutes: 5 },
      { minutes: 2000 },
      { nextDayAt: '9:00' },
      {},
      { minutes: 90, nextDayAt: '09:00' },
    ]) {
      expect(threads(bad)).toBe(false);
    }
  });

  it('accepts YouTube without a delay only (T78)', () => {
    expect(channelsSchema.safeParse({ youtube: { language: 'de' } }).success).toBe(true);
    expect(
      channelsSchema.safeParse({ youtube: { language: 'de', delay: { minutes: 90 } } }).success,
    ).toBe(false);
  });

  it('rejects differing site and channel subscription URLs', () => {
    const yaml = realConfig().replace(
      'joinUrl: https://t.me/Faden_und_Stimmung',
      'joinUrl: https://t.me/different',
    );
    expect(() => parseTenantConfig(yaml)).toThrowError(/must match/);
  });

  it('validates the real tenant config file', () => {
    const config = parseTenantConfig(realConfig());
    expect(config.id).toBe('faden-und-stimmung');
    expect(config.languages).toEqual(['uk', 'de']);
    expect(config.meetingSchedule).toEqual({
      weekdays: ['tuesday', 'thursday'],
      time: '14:00',
      timezone: 'Europe/Berlin',
    });
    expect(config.channels.telegram).toEqual({
      channelId: 'TELEGRAM_CHANNEL_ID',
      joinUrl: 'https://t.me/Faden_und_Stimmung',
    });
    expect(config.channels.facebook).toEqual({ language: 'de' });
    expect(config.channels.youtube).toEqual({ language: 'de' });
    expect(config.channels.tiktok).toEqual({ language: 'de' });
    expect(config.channels.threads).toEqual({ language: 'de', delay: { minutes: 90 } });
    expect(Object.keys(config.channels)).toEqual([
      'telegram',
      'instagram',
      'facebook',
      'threads',
      'youtube',
      'tiktok',
      'pinterest',
    ]);
    expect(config.offerings).toEqual([]);
  });

  it('keeps TikTok to a tenant language and labels it by its brand (T88)', () => {
    const wrong = realConfig().replace(
      '  tiktok:\n    language: de',
      '  tiktok:\n    language: fr',
    );
    expect(wrong).not.toBe(realConfig());
    expect(() => parseTenantConfig(wrong)).toThrow('tiktok.language must be in tenant languages');
    expect(channelLabel('tiktok')).toBe('TikTok');
    expect(channelLabel('youtube')).toBe('YouTube');
  });

  it('reads one meeting day or several, always as weekdays (T84)', () => {
    expect(parseTenantConfig(secondTenant).meetingSchedule.weekdays).toEqual(['tuesday']);
    const several = secondTenant
      .replace(
        "  weekday: tuesday\n  time: '18:30'",
        "  weekdays: [tuesday, thursday, tuesday]\n  time: '18:30'",
      )
      .replace(
        '    reminder:\n      weekday: tuesday',
        '    reminder:\n      weekdays: [tuesday, thursday]',
      );
    const config = parseTenantConfig(several);
    expect(config.meetingSchedule).toEqual({
      weekdays: ['tuesday', 'thursday'],
      time: '18:30',
      timezone: 'Europe/Berlin',
    });
    expect(config.announcements.schedule.reminder).toEqual({
      weekdays: ['tuesday', 'thursday'],
      time: '17:00',
    });
    const both = secondTenant.replace(
      '  weekday: tuesday\n',
      '  weekday: tuesday\n  weekdays: [thursday]\n',
    );
    expect(() => parseTenantConfig(both)).toThrowError(/exactly one of weekday or weekdays/);
    const neither = secondTenant.replace("  weekday: tuesday\n  time: '18:30'", "  time: '18:30'");
    expect(() => parseTenantConfig(neither)).toThrowError(/exactly one of weekday or weekdays/);
  });

  it('parses two independent tenants', () => {
    const first = parseTenantConfig(realConfig());
    const second = parseTenantConfig(secondTenant);
    expect(first.id).not.toBe(second.id);
    expect(second.languages).toEqual(['de']);
    expect(second.channels.instagram).toEqual({ language: 'de' });
    expect(second.featureFlags.wotwPoll).toBe(true);
  });

  it('rejects a missing required field', () => {
    const withoutSchedule = realConfig().replace(
      /meetingSchedule:[\s\S]*?\nworkOfWeek:/,
      'workOfWeek:',
    );
    expect(() => parseTenantConfig(withoutSchedule)).toThrowError(TenantConfigError);
    expect(() => parseTenantConfig(withoutSchedule)).toThrowError(/meetingSchedule/);
  });

  it('rejects an unknown channel key', () => {
    const withTiktok = realConfig().replace(
      'channels:\n  telegram:',
      'channels:\n  tiktok:\n    language: de\n  telegram:',
    );
    expect(() => parseTenantConfig(withTiktok)).toThrowError(/tiktok/);
  });

  it('rejects a value that looks like a secret, not a secret name', () => {
    // Built by concatenation so the committed source contains no token shape.
    const fakeToken = `123456789:AA${'x7'.repeat(18)}`;
    const withToken = realConfig().replace('TELEGRAM_CHANNEL_ID', fakeToken);
    expect(() => parseTenantConfig(withToken)).toThrowError(/secret/);
  });

  it('rejects a lowercase value under a secret-named key', () => {
    const withLowercase = realConfig().replace(
      '    channelId: TELEGRAM_CHANNEL_ID',
      '    channelId: TELEGRAM_CHANNEL_ID\n    botToken: telegram_token_123',
    );
    expect(() => parseTenantConfig(withLowercase)).toThrowError(/secret/);
  });

  it('rejects an unknown IANA timezone', () => {
    const withBadTz = realConfig().replace('Europe/Berlin', 'Mars/Olympus_Mons');
    expect(() => parseTenantConfig(withBadTz)).toThrowError(/timezone/);
  });

  it('rejects instagram.language outside the tenant languages', () => {
    const withBadLanguage = realConfig().replace(
      '  instagram:\n    language: de',
      '  instagram:\n    language: fr',
    );
    expect(() => parseTenantConfig(withBadLanguage)).toThrowError(/instagram\.language/);
  });

  it('rejects facebook.language outside the tenant languages', () => {
    const withBadLanguage = realConfig().replace(
      '  facebook:\n    language: de',
      '  facebook:\n    language: fr',
    );
    expect(() => parseTenantConfig(withBadLanguage)).toThrowError(/facebook\.language/);
  });

  it('rejects a non-empty offerings stub', () => {
    const withOffering = realConfig().replace('offerings: []', 'offerings:\n  - paid-course');
    expect(() => parseTenantConfig(withOffering)).toThrowError(/offerings/);
  });

  describe('site section', () => {
    it('parses the real site section', () => {
      const site = parseTenantConfig(realConfig()).site;
      expect(site?.baseUrl).toBe('https://fadenundstimmung.de');
      expect(site?.defaultLanguage).toBe('de');
      expect(site?.theme.colors).toEqual({
        paper: '#e3ddcd',
        ground: '#27313c',
        ink: '#283442',
        muted: '#59616d',
        thread: '#b3362b',
      });
      expect(site?.theme.fonts).toEqual({ display: 'Gabriela', body: 'Onest' });
      expect(Object.keys(site?.circle?.texts ?? {}).sort()).toEqual(['de', 'uk']);
    });

    it('keeps cloth body and muted text above WCAG AA contrast', () => {
      const colors = parseTenantConfig(realConfig()).site!.theme.colors;
      const luminance = (hex: string) => {
        const linear = [1, 3, 5].map((offset) => {
          const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722;
      };
      for (const foreground of [colors.ink, colors.muted]) {
        const contrast = (luminance(colors.paper) + 0.05) / (luminance(foreground) + 0.05);
        expect(contrast).toBeGreaterThanOrEqual(4.5);
      }
    });

    it('is optional: a tenant without a site still parses', () => {
      expect(parseTenantConfig(secondTenant).site).toBeUndefined();
    });

    it('accepts a site without a circle page', () => {
      const withSite = secondTenant.replace(
        'featureFlags:',
        [
          'site:',
          '  baseUrl: https://woll.example',
          '  defaultLanguage: de',
          '  theme:',
          '    colors: { ground: "#27313c", paper: "#FFFFFF", ink: "#000000", muted: "#777777", thread: "#123456" }',
          '    fonts: { display: Inter, body: Inter }',
          'featureFlags:',
        ].join('\n'),
      );
      const site = parseTenantConfig(withSite).site;
      expect(site?.baseUrl).toBe('https://woll.example');
      expect(site?.circle).toBeUndefined();
    });

    it('rejects a defaultLanguage outside the tenant languages', () => {
      const bad = realConfig().replace('defaultLanguage: de', 'defaultLanguage: fr');
      expect(() => parseTenantConfig(bad)).toThrowError(/site\.defaultLanguage/);
    });

    it.each([
      'http://fadenundstimmung.de',
      'https://fadenundstimmung.de/',
      'https://fadenundstimmung.de/blog',
      'fadenundstimmung.de',
    ])('rejects baseUrl %s', (baseUrl) => {
      const bad = realConfig().replace(
        'baseUrl: https://fadenundstimmung.de',
        `baseUrl: ${baseUrl}`,
      );
      expect(() => parseTenantConfig(bad)).toThrowError(/baseUrl/);
    });

    it('rejects a colour that is not #RRGGBB', () => {
      const bad = realConfig().replace("paper: '#e3ddcd'", 'paper: white');
      expect(() => parseTenantConfig(bad)).toThrowError(/colour/);
    });

    it('rejects the removed rule theme key', () => {
      const bad = realConfig().replace(
        "      thread: '#b3362b'",
        "      thread: '#b3362b'\n      rule: '#000000'",
      );
      expect(() => parseTenantConfig(bad)).toThrowError(/rule/);
    });

    it('rejects circle texts that miss a tenant language', () => {
      const config = parseTenantConfig(realConfig());
      delete config.site!.circle!.texts.uk;
      const bad = JSON.stringify(config);
      expect(() => parseTenantConfig(bad)).toThrowError(/circle\.texts/);
    });

    it('allows omitted profiles but rejects an empty profile list', () => {
      const tenant = parseTenantConfig(realConfig());
      delete tenant.site!.profiles;
      expect(parseTenantConfig(JSON.stringify(tenant)).site?.profiles).toBeUndefined();
      tenant.site!.profiles = [];
      expect(() => parseTenantConfig(JSON.stringify(tenant))).toThrowError(/site\.profiles/);
    });

    it.each(['http://example.invalid/profile', 'javascript:alert(1)'])(
      'rejects a non-https profile URL: %s',
      (url) => {
        const tenant = parseTenantConfig(realConfig());
        tenant.site!.profiles = [{ network: 'custom', url }];
        expect(() => parseTenantConfig(JSON.stringify(tenant))).toThrowError(
          /site\.profiles\.0\.url/,
        );
      },
    );

    it('rejects a non-https join link', () => {
      const bad = realConfig().replace(/joinUrl: https:\/\/\S+/, 'joinUrl: http://t.me/channel');
      expect(bad).toContain('joinUrl: http://t.me/channel');
      expect(() => parseTenantConfig(bad)).toThrowError(/joinUrl/);
    });

    it('accepts an optional discussion group link and rejects non-https values', () => {
      expect(parseTenantConfig(realConfig()).site?.groupUrl).toBe('https://t.me/+Q7txJldGFzh0Wy');
      const withoutGroup = realConfig().replace(/\n  groupUrl: https:\/\/\S+/, '');
      expect(parseTenantConfig(withoutGroup).site?.groupUrl).toBeUndefined();
      const bad = realConfig().replace('groupUrl: https://', 'groupUrl: http://');
      expect(() => parseTenantConfig(bad)).toThrowError(/groupUrl/);
    });

    it('still refuses a secret-looking value inside the site section', () => {
      const bad = realConfig().replace(
        '  defaultLanguage: de',
        '  defaultLanguage: de\n  apiKey: lowercase-secret-value',
      );
      expect(() => parseTenantConfig(bad)).toThrowError(/secret/);
    });
  });

  it('knownChannelKeys matches the channels schema keys', () => {
    expect(knownChannelKeys).toEqual(Object.keys(channelsSchema.shape));
  });
});

describe('AI budget config', () => {
  const ai = `
ai:
  monthlyTargetEur: 20
  toleranceEur: 5
  translation:
    model: fixture-model
    inputEurPerMillion: 2
    outputEurPerMillion: 10
`;
  it('accepts tenant-local budgets and tariffs while keeping ai optional', () => {
    expect(parseTenantConfig(secondTenant).ai).toBeUndefined();
    expect(parseTenantConfig(secondTenant + ai).ai?.monthlyTargetEur).toBe(20);
  });
  it.each([
    ai.replace('monthlyTargetEur: 20', 'monthlyTargetEur: 0'),
    ai.replace('toleranceEur: 5', 'toleranceEur: -1'),
    ai.replace('inputEurPerMillion: 2', 'inputEurPerMillion: -2'),
    ai.replace('inputEurPerMillion: 2', 'inputEurPerMillion: .inf'),
    ai.replace('inputEurPerMillion: 2', 'inputEurPerMillion: 2\n    unknown: 1'),
    ai.replace('toleranceEur: 5', 'toleranceEur: 5\n  unknown: true'),
  ])('rejects malformed or unknown ai fields', (section) => {
    expect(() => parseTenantConfig(secondTenant + section)).toThrow(TenantConfigError);
  });
});

it('rejects Threads languages outside the tenant language set and unknown settings', () => {
  expect(() =>
    parseTenantConfig(
      realConfig().replace('  threads:\n    language: de', '  threads:\n    language: fr'),
    ),
  ).toThrow(/threads.language/);
  expect(
    channelsSchema.safeParse({ threads: { language: 'de', accessToken: 'bad' } }).success,
  ).toBe(false);
});

describe.each(['wordmark', 'logo', 'mark'] as const)('%s path', (asset) => {
  const schema = siteSchema.shape.theme.shape[asset];
  it('accepts an optional repository SVG', () => {
    expect(schema.safeParse(undefined).success).toBe(true);
    expect(schema.safeParse('config/tenants/assets/hand.svg').success).toBe(true);
  });
  it.each([
    '../hand.svg',
    '/hand.svg',
    'assets/../hand.svg',
    'https://example.invalid/hand.svg',
    'C:\\hand.svg',
    'hand.png',
    'hand.svg?x',
    'assets/%2e%2e/hand.svg',
  ])('rejects %s', (value) => {
    expect(schema.safeParse(value).success).toBe(false);
  });
});

describe('making-of configuration', () => {
  it('accepts all supported contact kinds and an absent making-of section', () => {
    const config = parseTenantConfig(realConfig());
    config.site!.makingOf!.contacts = [
      { kind: 'github', url: 'https://github.com/fixture' },
      { kind: 'linkedin', url: 'https://www.linkedin.com/in/fixture' },
      { kind: 'email', url: 'mailto:fixture@example.invalid' },
    ];
    expect(parseTenantConfig(JSON.stringify(config)).site!.makingOf!.contacts).toHaveLength(3);
    delete config.site!.makingOf;
    expect(parseTenantConfig(JSON.stringify(config)).site!.makingOf).toBeUndefined();
  });
  it.each([
    ['github', 'http://github.com/fixture'],
    ['linkedin', 'javascript:alert(1)'],
    ['email', 'https://example.invalid'],
    ['email', 'data:text/plain,fixture'],
    ['github', 'mailto:fixture@example.invalid'],
    ['other', 'https://example.invalid'],
  ])('rejects %s contact with %s', (kind, url) => {
    const config = JSON.parse(JSON.stringify(parseTenantConfig(realConfig())));
    config.site.makingOf.contacts = [{ kind, url }];
    expect(() => parseTenantConfig(JSON.stringify(config))).toThrow();
  });
  it('rejects missing localized text or role', () => {
    for (const field of ['texts', 'role'] as const) {
      const config = parseTenantConfig(realConfig());
      delete config.site!.makingOf![field].uk;
      expect(() => parseTenantConfig(JSON.stringify(config))).toThrow();
    }
  });
});
