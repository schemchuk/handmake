import { structuralVideo } from './fixtures/video';
import { execFile } from 'node:child_process';
import { access, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import type { Post, Show } from '@handmake/core';

import { newsletterFormAction } from './fixtures/newsletter';
import { createPortfolioFixture, ids } from './fixtures/portfolio';

const exec = promisify(execFile);
const siteDir = path.resolve(import.meta.dirname, '..');
async function build(root: string, dist: string, indexable = false) {
  return exec('pnpm', ['exec', 'astro', 'build', '--outDir', dist], {
    cwd: siteDir,
    timeout: 60_000,
    maxBuffer: 2_000_000,
    env: {
      ...process.env,
      SITE_REPO_ROOT: root,
      SITE_TENANT: 'fixture',
      SITE_INDEXABLE: String(indexable),
      SITE_REQUIRE_LEGAL: 'true',
      IMPRESSUM_NAME: 'Legal Fixture Name',
      IMPRESSUM_STREET: 'Legal Fixture Street',
      IMPRESSUM_CITY: 'Legal Fixture City',
      IMPRESSUM_EMAIL: 'legal-fixture@example.invalid',
      ASTRO_TELEMETRY_DISABLED: '1',
      NODE_ENV: 'production',
    },
  }).catch((error: Error & { stdout?: string; stderr?: string }) => {
    throw new Error(`${error.message}\n${error.stdout ?? ''}\n${error.stderr ?? ''}`);
  });
}
const html = (dist: string, route: string) =>
  readFile(path.join(dist, route, 'index.html'), 'utf8');
describe('portfolio fixture build', () => {
  it('builds localized lists/details, valid navigation, truthful provenance and responsive images while preserving originals', async () => {
    const fixture = await createPortfolioFixture();
    const { root, dist, original } = fixture;
    try {
      const marker = {
        visible: 'KI-generiertes Model' as const,
        machineReadable: { format: 'fixture', value: 'fixture' },
      };
      const generatedMetadata = {
        provenance: 'ai-generated' as const,
        model: 'fixture',
        promptVersion: 'v1',
        callId: 'fixture',
        marker,
      };
      const show: Show = {
        id: '01JBCA1B2C3D4E5F6G7H8J9K1A',
        tenant: 'fixture',
        date: '2026-11-03T12:00:00Z',
        workId: ids.a,
        template: 'worn',
        provenance: 'ai-assisted',
        model: {
          id: 'fixture',
          name: 'Fixture Persona',
          look: 'fixture',
          referenceImage: 'fixture',
          fictional: true,
          adult: true,
        },
        originals: [{ fileName: 'a.jpg', provenance: 'human' }],
        authentic: [
          { fileName: 'authentic.jpg', kind: 'photo', provenance: 'human', people: 'none' },
          { fileName: 'authentic.mp4', kind: 'video', provenance: 'human', people: 'none' },
        ],
        images: [1, 2, 3].map((i) => ({ ...generatedMetadata, fileName: `image-${i}.png` })),
        video: { ...generatedMetadata, fileName: 'video.mp4', durationSeconds: 5 },
        versions: {
          de: { description: 'DE show <b>fixture</b>', provenance: 'human' },
          uk: { description: 'UA show fixture', provenance: 'ai-assisted' },
        },
      };
      // Structural bytes test transport preservation; marker verification belongs to publication.
      const marked = await sharp(original).png().toBuffer();
      const video = structuralVideo();
      await fixture.store.saveShow(show, [
        { fileName: 'authentic.jpg', data: original },
        { fileName: 'authentic.mp4', data: video },
        ...show.images.map(({ fileName }) => ({ fileName, data: marked })),
        { fileName: show.video.fileName, data: video },
      ]);
      const untranslatedShow = {
        ...show,
        authentic: undefined,
        id: '01JBCA1B2C3D4E5F6G7H8J9K1B',
        date: '2026-11-04T12:00:00Z',
        versions: { uk: show.versions.uk! },
      };
      await fixture.store.saveShow(untranslatedShow, [
        ...show.images.map(({ fileName }) => ({ fileName, data: marked })),
        { fileName: show.video.fileName, data: video },
      ]);
      const germanShow = {
        ...untranslatedShow,
        id: '01JBCA1B2C3D4E5F6G7H8J9K1C',
        date: '2026-11-02T12:00:00Z',
        workId: ids.c,
        versions: { de: show.versions.de! },
      };
      await fixture.store.saveShow(germanShow, [
        ...show.images.map(({ fileName }) => ({ fileName, data: marked })),
        { fileName: show.video.fileName, data: video },
      ]);
      await fixture.store.savePost(
        {
          id: '01JBCA1B2C3D4E5F6G7H8J9K0M',
          tenant: 'fixture',
          date: '2026-11-04T10:00:00Z',
          publishAt: 'now',
          type: 'free',
          photos: ['post.jpg'],
          channels: ['telegram'],
          versions: { de: { provenance: 'ai-assisted' }, uk: { provenance: 'ai-assisted' } },
          texts: { de: 'Fixture post', uk: 'Тестовий допис' },
        },
        [{ fileName: 'post.jpg', data: original }],
      );
      fixture.tenant.channels.telegram!.joinUrl = 'https://t.me/fixture_join';
      fixture.tenant.site!.circle = {
        joinUrl: 'https://t.me/fixture_join',
        texts: {
          de: { title: 'Kreis', what: 'Handarbeit', where: 'Landshut' },
          uk: { title: 'Гурток', what: 'Рукоділля', where: 'Ландсгут' },
        },
      };
      fixture.tenant.site!.theme.wordmark = 'config/tenants/wordmark.svg';
      await writeFile(
        path.join(root, 'config/tenants/wordmark.svg'),
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1890 1581"><path fill="currentColor" d="M0 0h10v10z"/></svg>',
      );
      await writeFile(
        path.join(root, 'config/tenants/fixture.yaml'),
        JSON.stringify(fixture.tenant),
      );
      const workWithVideo = (await fixture.store.readWork('fixture', ids.a))!;
      await fixture.store.saveWork(
        { ...workWithVideo, video: { fileName: 'video.mp4', provenance: 'human', people: 'none' } },
        [],
        video,
      );
      const crossLanguageWork = (await fixture.store.readWork('fixture', ids.b))!;
      await fixture.store.saveWork(
        {
          ...crossLanguageWork,
          versions: { uk: crossLanguageWork.versions.uk! },
          video: { fileName: 'original.mp4', provenance: 'human', people: 'none' },
        },
        [],
        video,
      );
      const crossLanguageShow = {
        ...show,
        id: '01JBCA1B2C3D4E5F6G7H8J9K1D',
        date: '2026-11-01T12:00:00Z',
        workId: ids.b,
        authentic: [show.authentic![0]!],
      };
      await fixture.store.saveShow(crossLanguageShow, [
        { fileName: 'authentic.jpg', data: original },
        ...show.images.map(({ fileName }) => ({ fileName, data: marked })),
        { fileName: show.video.fileName, data: video },
      ]);
      const result = await build(root, dist);
      const home = await html(dist, '');
      expect(home).toMatch(
        /<h1><span class="visually-hidden">[^<]+<\/span><span class="hand" aria-hidden="true"><\/span><\/h1>/,
      );
      expect(await readFile(path.join(dist, 'wordmark.svg'), 'utf8')).toContain('currentColor');
      for (const tag of home.match(/<img\b[^>]*>/g) ?? []) {
        expect(tag).toMatch(/width="\d+"/);
        expect(tag).toMatch(/height="\d+"/);
      }
      for (const route of ['', 'uk']) {
        const home = await html(dist, route);
        expect(home).toContain('class="roll-bar"');
        expect(home).toContain('class="roll"');
        expect(home).toContain('id="main" class="cloth"');
        expect(home).toMatch(/class="seam"[^>]*aria-hidden="true"/);
        expect(home).toMatch(/class="needle"[^>]*aria-hidden="true"/);
        const seamScript = home.match(
          /<script type="module" src="(\/_astro\/[^"]+\.js)"><\/script>/,
        );
        expect(seamScript).not.toBeNull();
        const script = await readFile(path.join(dist, seamScript![1]!), 'utf8');
        expect(script).toContain('--sewn');
        expect(script).toContain('--turn');
        expect(home).not.toContain('stitch--draw');
        expect(home).toContain('class="fringe" aria-hidden="true"');
        expect(home).toContain('name="theme-color" content="#27313c"');
      }
      for (const file of await readdir(dist, { recursive: true })) {
        if (!file.endsWith('.html')) continue;
        const page = await readFile(path.join(dist, file), 'utf8');
        expect(page).toContain('href="https://t.me/fixture_join"');
        if (/^(uk\/)?(posts|works|shows)\/[^/]+\/index.html$/.test(file)) {
          const detail = /^(uk\/)?(works|shows)\//.test(file);
          expect(page.match(/class="join-channel"/g)).toHaveLength(detail ? 1 : 2);
          if (detail) {
            expect(page.match(/<form /g)).toHaveLength(1);
            expect(page).toContain(`method="POST" action="${newsletterFormAction}"`);
            expect(page).toContain('type="email" name="EMAIL"');
            expect(page).toContain('name="html_type" value="simple"');
            expect(page).toContain(`name="locale" value="${file.startsWith('uk/') ? 'uk' : 'de'}"`);
            expect(page).toContain('name="email_address_check" value=""');
            expect(page).not.toContain('sib-styles.css');
            expect(page).not.toContain('end-form/build/main.js');
            expect(page).not.toContain('recaptcha');
          }
          expect(page).toContain(
            file.startsWith('uk/') ? 'Підписатися на Telegram-канал' : 'Telegram-Kanal abonnieren',
          );
        }
      }
      for (const value of [
        'Legal Fixture Name',
        'Legal Fixture Street',
        'Legal Fixture City',
        'legal-fixture@example.invalid',
      ]) {
        expect(result.stdout + result.stderr).not.toContain(value);
        for (const route of ['impressum', 'datenschutz', 'uk/impressum', 'uk/datenschutz']) {
          expect(await html(dist, route)).toContain(value);
        }
      }
      expect(await readFile(path.join(dist, '404.html'), 'utf8')).toContain('Seite nicht gefunden');
      expect(await html(dist, 'uk/404')).toContain('Сторінку не знайдено');
      for (const route of ['kreis', 'uk/kreis'] as const) {
        const page = await html(dist, route);
        expect(page).toContain('href="https://t.me/fixture_join"');
        expect(page).not.toContain('class="group"');
        expect(page).not.toContain('Austauschgruppe');
        expect(page).not.toContain('Група для обміну');
        const language = route === 'kreis' ? 'de' : 'uk';
        const otherLanguage = language === 'de' ? 'uk' : 'de';
        const presentation = page.match(/<a\b[^>]*href="\/praesentation\/[^"]+"[^>]*>[^<]*<\/a>/g);
        expect(presentation).toHaveLength(1);
        expect(presentation![0]).toContain(`href="/praesentation/${language}.pdf"`);
        expect(presentation![0]).toContain('class="button"');
        expect(presentation![0]).toContain('type="application/pdf"');
        expect(presentation![0]).not.toMatch(/\bdownload\b/);
        expect(presentation![0]).toContain(
          language === 'de' ? 'Präsentation ansehen (PDF)' : 'Переглянути презентацію (PDF)',
        );
        expect(page).not.toContain(`/praesentation/${otherLanguage}.pdf`);
        expect(page.indexOf(presentation![0]!)).toBeGreaterThan(
          page.indexOf('href="https://t.me/fixture_join"'),
        );
      }
      await expect(access(path.join(dist, 'sitemap.xml'))).rejects.toThrow();
      expect(await readFile(path.join(dist, 'robots.txt'), 'utf8')).toContain('Disallow: /');
      for (const route of ['geschenk', 'uk/geschenk']) {
        expect(await html(dist, route)).toContain('href="/geschenk/rosenbluete.pdf" download');
      }
      expect(await readFile(path.join(dist, 'geschenk/rosenbluete.pdf'))).toEqual(
        await readFile(path.join(siteDir, 'public/geschenk/rosenbluete.pdf')),
      );
      const showUrl = `shows/${show.id.toLowerCase()}`;
      const showHtml = await html(dist, showUrl);
      expect(showHtml.match(/<figcaption[^>]*>KI-generiertes Model<\/figcaption>/g)).toHaveLength(
        4,
      );
      expect(showHtml).toContain('(3/3)"');
      expect(showHtml).toContain('Fixture Persona');
      expect(showHtml).toContain(`/works/${ids.a.toLowerCase()}/`);
      expect(showHtml).toContain('DE show &lt;b&gt;fixture&lt;/b&gt;');
      expect(showHtml).toContain('controls');
      expect(showHtml).toContain(`rel="canonical" href="https://example.invalid/${showUrl}/"`);
      expect(showHtml).toContain(`hreflang="uk" href="https://example.invalid/uk/${showUrl}/"`);
      expect(await html(dist, `uk/${showUrl}`)).toContain('UA show fixture');
      expect(await html(dist, 'shows')).not.toContain(untranslatedShow.id.toLowerCase());
      expect(await html(dist, '')).toContain(`/${showUrl}/`);
      expect(await html(dist, 'uk')).toContain(`/uk/shows/${untranslatedShow.id.toLowerCase()}/`);
      await expect(
        access(path.join(dist, `shows/${untranslatedShow.id.toLowerCase()}/index.html`)),
      ).rejects.toThrow();
      expect(
        await readFile(path.join(dist, `show-media/${show.id.toLowerCase()}/image-1.png`)),
      ).toEqual(marked);
      expect(
        await readFile(path.join(dist, `show-media/${show.id.toLowerCase()}/video.mp4`)),
      ).toEqual(video);
      for (const [prefix, label] of [
        ['', 'Originalarbeit'],
        ['uk/', 'Оригінальна робота'],
      ]) {
        const postHtml = await html(dist, `${prefix}posts/01jbca1b2c3d4e5f6g7h8j9k0m`);
        expect(postHtml).toContain(label);
        expect(postHtml).not.toContain('Mit KI-Unterstützung erstellt');
        expect(postHtml).not.toContain('Створено за допомогою ШІ');
      }
      for (const [prefix, label] of [
        ['', 'Originalarbeit'],
        ['uk/', 'Оригінальна робота'],
      ]) {
        const page = await html(dist, `${prefix}${showUrl}`);
        expect(page).toContain(`<h2 id="authentic-heading">${label}</h2>`);
        expect(page.indexOf('authentic.jpg')).toBeLessThan(page.indexOf('image-1.png'));
        const block = page
          .split('<section aria-labelledby="authentic-heading">')[1]!
          .split('</section>')[0]!;
        expect(block).not.toContain('KI-generiertes');
        expect(block).toContain('alt=');
        expect(block).toContain('authentic.mp4');
        expect(block.match(/<video\b/g)).toHaveLength(1);
        expect(block).not.toContain('/work-media/');
      }
      expect(await html(dist, `shows/${germanShow.id.toLowerCase()}`)).not.toContain(
        'authentic-heading',
      );
      for (const prefix of ['', 'uk/']) {
        const page = await html(dist, `${prefix}shows/${crossLanguageShow.id.toLowerCase()}`);
        const block = page
          .split('<section aria-labelledby="authentic-heading">')[1]!
          .split('</section>')[0]!;
        expect(block).toContain('authentic.jpg');
        expect(block).toContain(`src="/work-media/${ids.b.toLowerCase()}/original.mp4"`);
        expect(block.match(/<video\b/g)).toHaveLength(1);
        expect(block).not.toContain('KI-generiertes');
      }
      const inheritedPage = await html(dist, `uk/shows/${untranslatedShow.id.toLowerCase()}`);
      const inheritedBlock = inheritedPage
        .split('<section aria-labelledby="authentic-heading">')[1]!
        .split('</section>')[0]!;
      expect(inheritedBlock).toContain('Оригінальна робота');
      expect(inheritedBlock).toContain(`src="/work-media/${ids.a.toLowerCase()}/video.mp4"`);
      expect(inheritedBlock).toContain('controls');
      expect(inheritedBlock).toContain('playsinline');
      expect(inheritedBlock).toContain('preload="metadata"');
      expect(inheritedBlock).toContain('aria-label="Оригінальна робота:');
      expect(inheritedBlock).toContain('<a href="/work-media/');
      expect(inheritedBlock).not.toContain('KI-generiertes');
      expect(inheritedBlock.match(/<video\b/g)).toHaveLength(1);
      expect(inheritedPage.indexOf('authentic-heading')).toBeLessThan(
        inheritedPage.indexOf('image-1.png'),
      );
      expect(
        await readFile(path.join(dist, `show-media/${show.id.toLowerCase()}/authentic.jpg`)),
      ).toEqual(original);
      expect(
        await readFile(path.join(dist, `show-media/${show.id.toLowerCase()}/authentic.mp4`)),
      ).toEqual(video);
      const workUrl = `works/${ids.a.toLowerCase()}`;
      const de = await html(dist, workUrl);
      const uk = await html(dist, `uk/${workUrl}`);
      expect(de).toContain(`rel="canonical" href="https://example.invalid/${workUrl}/"`);
      expect(uk).toContain(`rel="canonical" href="https://example.invalid/uk/${workUrl}/"`);
      expect(de).toContain(`hreflang="uk" href="https://example.invalid/uk/${workUrl}/"`);
      expect(de).toContain('Beschreibung: Von KI erstellt');
      expect(uk).not.toContain('Створено за допомогою ШІ');
      expect(uk).toContain('Оригінальна робота');
      expect(de).toContain('Originalarbeit');
      expect(de).toContain('Literal &lt;b&gt;fixture&lt;/b&gt; text.');
      expect(de).not.toContain('<p>Literal <b>fixture</b> text.</p>');
      for (const [page, label] of [
        [de, 'Originalarbeit'],
        [uk, 'Оригінальна робота'],
      ]) {
        const player = page!.match(/<video\b[\s\S]*?<\/video>/g);
        expect(player).toHaveLength(1);
        expect(player![0]).toContain('controls');
        expect(player![0]).toContain('playsinline');
        expect(player![0]).toContain('preload="metadata"');
        expect(player![0]).not.toContain('autoplay');
        expect(player![0]).toContain(`aria-label="${label}:`);
        expect(player![0]).toContain(`src="/work-media/${ids.a.toLowerCase()}/video.mp4"`);
        expect(player![0]).toContain('type="video/mp4"');
        expect(page).toContain(`<figcaption class="credit">${label}</figcaption>`);
        expect(page!.lastIndexOf('b.png')).toBeLessThan(page!.indexOf('<video'));
      }
      expect(
        await readFile(path.join(dist, `work-media/${ids.a.toLowerCase()}/video.mp4`)),
      ).toEqual(video);
      for (const prefix of ['', 'uk/']) {
        expect(await html(dist, `${prefix}works/${ids.c.toLowerCase()}`)).not.toContain('<video');
      }
      await expect(
        access(path.join(dist, `work-media/${ids.c.toLowerCase()}/video.mp4`)),
      ).rejects.toThrow();
      expect(de).toContain('srcset=');
      expect(de).toContain('width="1440"');
      expect(de).toContain('loading="lazy"');
      const imageUrl = /src="(\/work-media\/[^\"]+)"/.exec(de)![1]!;
      const metadata = await sharp(await readFile(path.join(dist, imageUrl))).metadata();
      expect(metadata.format).toBe('webp');
      expect(metadata.width).toBe(1440);
      expect(metadata.exif).toBeUndefined();
      expect(Buffer.from((await fixture.store.readWorkPhoto('fixture', ids.a, 'a.jpg'))!)).toEqual(
        original,
      );
      const list = await html(dist, 'works');
      expect(list.indexOf(`/works/${ids.a.toLowerCase()}/`)).toBeLessThan(
        list.indexOf(`/works/${ids.c.toLowerCase()}/`),
      );
      expect(list).not.toContain(ids.b.toLowerCase());
      expect(list).not.toContain(ids.foreign.toLowerCase());
      const collection = await html(dist, 'collections/first');
      expect(collection).toContain(`/works/${ids.a.toLowerCase()}/`);
      expect(collection).toContain(`/works/${ids.c.toLowerCase()}/`);
      expect(collection).not.toContain(ids.b.toLowerCase());
      const collections = await html(dist, 'uk/collections');
      expect(collections.indexOf('/uk/collections/first/')).toBeLessThan(
        collections.indexOf('/uk/collections/second/'),
      );
      await expect(
        access(path.join(dist, `works/${ids.b.toLowerCase()}/index.html`)),
      ).rejects.toThrow();
      await expect(access(path.join(dist, 'collections/second/index.html'))).rejects.toThrow();
      const untranslated = await html(dist, `uk/works/${ids.b.toLowerCase()}`);
      expect(untranslated).not.toContain('hreflang="de"');
      for (const route of [
        'works',
        'collections',
        'collections/first',
        'uk/collections',
        'uk/collections/second',
        workUrl,
        `uk/${workUrl}`,
        `uk/works/${ids.b.toLowerCase()}`,
      ]) {
        for (const [, href] of (await html(dist, route)).matchAll(/<a\b[^>]*href="(\/[^\"]*)"/g)) {
          await expect(
            access(path.join(dist, href!, href!.endsWith('.mp4') ? '' : 'index.html')),
          ).resolves.toBeUndefined();
        }
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }, 60_000);

  it('fails when a declared work video is missing', async () => {
    const { root, dist, store } = await createPortfolioFixture();
    try {
      const work = (await store.readWork('fixture', ids.a))!;
      await store.saveWork(
        {
          ...work,
          video: { fileName: 'video.mp4', provenance: 'human', people: 'none' },
        },
        [],
      );
      await expect(build(root, dist)).rejects.toThrow('video.mp4');
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }, 60_000);

  it('fails loudly on malformed stored work rather than dropping it', async () => {
    const { root, dist } = await createPortfolioFixture();
    try {
      await writeFile(path.join(root, 'content/works', ids.a, 'index.md'), 'broken work');
      await expect(build(root, dist)).rejects.toThrow(`content/works/${ids.a}/index.md`);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }, 60_000);

  it('links the discussion group on the circle page when site.groupUrl is set', async () => {
    const fixture = await createPortfolioFixture();
    const { root, dist } = fixture;
    try {
      fixture.tenant.channels.telegram!.joinUrl = 'https://t.me/fixture_join';
      fixture.tenant.site!.circle = {
        joinUrl: 'https://t.me/fixture_join',
        texts: {
          de: { title: 'Kreis', what: 'Handarbeit', where: 'Landshut' },
          uk: { title: 'Гурток', what: 'Рукоділля', where: 'Ландсгут' },
        },
      };
      fixture.tenant.site!.groupUrl = 'https://t.me/fixture_group';
      delete fixture.tenant.site!.newsletter;
      await writeFile(
        path.join(root, 'config/tenants/fixture.yaml'),
        JSON.stringify(fixture.tenant),
      );
      await build(root, dist);
      await expect(access(path.join(dist, 'geschenk/index.html'))).rejects.toThrow();
      const workPage = await html(dist, `works/${ids.a.toLowerCase()}`);
      expect(workPage).not.toContain('<form ');
      expect(workPage.match(/class="join-channel"/g)).toHaveLength(2);
      const de = await html(dist, 'kreis');
      const uk = await html(dist, 'uk/kreis');
      for (const [page, button] of [
        [de, 'Zur Austauschgruppe'],
        [uk, 'До групи'],
      ] as const) {
        expect(page).toContain('href="https://t.me/fixture_group"');
        expect(page).toContain(`>${button}</a>`);
      }
      expect(de).toContain('Austauschgruppe');
      expect(uk).toContain('Група для обміну');
      expect(de).not.toContain('Група для обміну');
      expect(uk).not.toContain('Austauschgruppe');
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }, 60_000);
});

it('excludes flagged posts, works, shows and their media from an indexable build and sitemap', async () => {
  const { root, dist, store, tenant } = await createPortfolioFixture();
  try {
    const post: Post = {
      id: '01JBCA1B2C3D4E5F6G7H8J9K0M',
      tenant: 'fixture',
      date: '2026-11-04T10:00:00Z',
      publishAt: 'now',
      type: 'free',
      photos: ['photo.jpg'],
      channels: ['telegram'],
      versions: { de: { provenance: 'human' }, uk: { provenance: 'human' } },
      texts: { de: 'Hidden fixture text', uk: 'Hidden fixture text' },
      siteExcluded: true,
    };
    await store.savePost(post, [{ fileName: 'photo.jpg', data: Buffer.from('hidden') }]);
    const publicPost = {
      ...post,
      id: '01JBCA1B2C3D4E5F6G7H8J9K0N',
      photos: [],
      siteExcluded: false,
      texts: { de: 'Public fixture text', uk: 'Public fixture text' },
    };
    await store.savePost(publicPost, []);
    for (const id of [ids.a, ids.b]) {
      const work = (await store.readWork('fixture', id))!;
      await store.saveWork(
        {
          ...work,
          siteExcluded: true,
          video: { fileName: 'video.mp4', provenance: 'human', people: 'none' },
        },
        [],
        Buffer.from('hidden video'),
      );
    }
    const hiddenShow = JSON.parse(
      await readFile(
        new URL('../../../packages/core/test/fixtures/show.json', import.meta.url),
        'utf8',
      ),
    ) as Show;
    hiddenShow.tenant = 'fixture';
    hiddenShow.workId = ids.c;
    hiddenShow.siteExcluded = true;
    hiddenShow.originals = [{ fileName: 'a.jpg', provenance: 'human' }];
    await store.saveShow(
      hiddenShow,
      [...hiddenShow.images, hiddenShow.video].map(({ fileName }) => ({
        fileName,
        data: Buffer.from('hidden media'),
      })),
    );
    await build(root, dist, true);
    const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
    expect(sitemap).toContain(publicPost.id.toLowerCase());
    expect(sitemap).not.toContain(post.id.toLowerCase());
    for (const id of [ids.a, ids.b, hiddenShow.id]) {
      expect(sitemap).not.toContain(id.toLowerCase());
      for (const prefix of ['', 'uk/']) {
        for (const section of ['works', 'shows']) {
          await expect(
            access(path.join(dist, prefix, section, id.toLowerCase())),
          ).rejects.toThrow();
        }
      }
      for (const section of ['work-media', 'show-media']) {
        await expect(access(path.join(dist, section, id.toLowerCase()))).rejects.toThrow();
      }
      for (const file of await readdir(dist, { recursive: true })) {
        if (file.endsWith('.html'))
          expect(await readFile(path.join(dist, file), 'utf8')).not.toContain(id.toLowerCase());
      }
    }
    expect(sitemap).toContain(ids.c.toLowerCase());
    expect(sitemap).not.toContain('/collections/second/');
    for (const prefix of ['', 'uk/']) {
      const home = await html(dist, prefix);
      expect(home).toContain(`<h1>${tenant.name}</h1>`);
      expect(home).not.toContain('class="hand"');
      expect(home).not.toContain('Hidden fixture text');
      expect(home).not.toContain('noindex');
      await expect(
        access(path.join(dist, prefix, 'posts', post.id.toLowerCase())),
      ).rejects.toThrow();
      expect(await html(dist, prefix + 'posts/' + publicPost.id.toLowerCase())).toContain(
        'Public fixture text',
      );
    }
    await expect(access(path.join(dist, 'media', post.id.toLowerCase()))).rejects.toThrow();
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}, 60_000);

describe('profile fixture builds', () => {
  it.each([false, true])(
    'builds with profiles configured: %s',
    async (configured) => {
      const fixture = await createPortfolioFixture();
      const { root, dist, tenant } = fixture;
      try {
        const profiles = [
          { network: 'instagram', url: 'https://example.invalid/profile?x=<&y=>', lead: ['de'] },
          { network: 'telegram', url: 'https://t.me/fixture', lead: ['uk'] },
          { network: 'custom network', url: 'https://example.invalid/custom' },
          { network: 'tiktok', url: 'https://example.invalid/tiktok' },
        ];
        tenant.site!.circle = {
          joinUrl: tenant.channels.telegram!.joinUrl!,
          texts: {
            de: { title: 'Kreis', what: 'Handarbeit', where: 'Landshut' },
            uk: { title: 'Гурток', what: 'Рукоділля', where: 'Ландсгут' },
          },
        };
        if (configured) {
          tenant.site!.profiles = profiles;
          for (const asset of ['logo', 'mark'] as const) {
            tenant.site!.theme[asset] = `config/tenants/${asset}.svg`;
            await writeFile(
              path.join(root, tenant.site!.theme[asset]!),
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#955341"/></svg>',
            );
          }
        }
        await writeFile(path.join(root, 'config/tenants/fixture.yaml'), JSON.stringify(tenant));
        await build(root, dist);
        for (const asset of ['logo.svg', 'mark.svg', 'apple-touch-icon.png', 'favicon-32.png']) {
          if (configured) {
            const bytes = await readFile(path.join(dist, asset));
            if (asset.endsWith('.png')) {
              const metadata = await sharp(bytes).metadata();
              const size = asset === 'favicon-32.png' ? 32 : 180;
              expect(metadata.width).toBe(size);
              expect(metadata.height).toBe(size);
              expect(metadata.hasAlpha).toBe(asset === 'favicon-32.png');
            } else expect(bytes.toString()).toContain('<svg');
          } else await expect(access(path.join(dist, asset))).rejects.toThrow();
        }
        for (const file of await readdir(dist, { recursive: true })) {
          if (!file.endsWith('.html')) continue;
          const page = await readFile(path.join(dist, file), 'utf8');
          for (const asset of [
            '/mark.svg',
            '/favicon-32.png',
            '/apple-touch-icon.png',
            '/logo.svg',
          ]) {
            expect(page.includes(`="${asset}"`)).toBe(configured);
          }
          if (configured) {
            expect(page).toMatch(/<link rel="icon" href="\/mark.svg" type="image\/svg\+xml"/);
            expect(page).toMatch(
              /<link rel="icon" href="\/favicon-32.png" sizes="32x32" type="image\/png"/,
            );
            expect(page).toMatch(/<link rel="apple-touch-icon" href="\/apple-touch-icon.png"/);
            expect(page).toMatch(
              /<a class="wordmark"[^>]*>\s*<img src="\/mark.svg" alt="" width="64" height="64"/,
            );
            expect(page).toContain(
              `src="/logo.svg" alt="${tenant.name}" width="1000" height="1000"`,
            );
          } else expect(page).toContain(`<span>${tenant.name}</span>`);
        }
        // T85: the front page and /llms.txt say what the circle is, when and where.
        const llms = await readFile(path.join(dist, 'llms.txt'), 'utf8');
        expect(llms.startsWith(`# ${tenant.name}\n\n> Handarbeit\n`)).toBe(true);
        expect(llms.indexOf('## Kreis (de)')).toBeLessThan(llms.indexOf('## Гурток (uk)'));
        expect(llms).toContain(`- Wo: Landshut`);
        expect(llms).toContain(`(${tenant.site!.baseUrl}/uk/kreis/)`);
        expect(llms.includes('https://t.me/fixture')).toBe(configured);
        for (const lang of ['de', 'uk']) {
          const page = await html(dist, lang === 'de' ? '' : 'uk');
          const intro = page.split('<div class="intro">')[1]!.split('</div>')[0]!;
          expect(intro).toContain(lang === 'de' ? '<dd>Landshut</dd>' : '<dd>Ландсгут</dd>');
          expect(intro).toContain(lang === 'de' ? 'href="/kreis/"' : 'href="/uk/kreis/"');
          const footer = page.split('<footer')[1]!;
          if (configured) {
            expect(footer.indexOf(lang === 'de' ? '>Instagram<' : '>Telegram<')).toBeLessThan(
              footer.indexOf(lang === 'de' ? '>Telegram<' : '>Instagram<'),
            );
            expect(footer.match(/rel="me"/g)).toHaveLength(4);
            expect(footer).not.toContain('target=');
            expect(footer).not.toContain('join-channel');
            expect(footer).toContain('Custom network');
            expect(footer).toContain('>TikTok<');
            const json = page.match(
              /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
            )![1]!;
            expect(json).not.toMatch(/[<>&]/);
            const circle = tenant.site!.circle!.texts[lang]!;
            expect(JSON.parse(json)).toEqual({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: tenant.name,
              url: tenant.site!.baseUrl,
              description: circle.what,
              location: { '@type': 'Place', name: circle.title, address: circle.where },
              sameAs: profiles.map(({ url }) => url),
            });
            expect(await html(dist, lang === 'de' ? 'works' : 'uk/works')).not.toContain(
              'application/ld+json',
            );
          } else {
            expect(footer).toContain('join-channel');
            expect(page).not.toContain('application/ld+json');
          }
        }
      } finally {
        await rm(root, { recursive: true, force: true });
      }
    },
    60_000,
  );
});
