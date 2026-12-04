import { uiStrings } from '../lib/i18n';
import { absoluteUrl, pagePath } from '../lib/paths';
import { formatMeeting } from '../lib/schedule';
import { loadSiteData } from '../lib/site-data';

/**
 * T85: /llms.txt (llmstxt.org), a plain map of the site for answer engines.
 * Built from the tenant config only (the author's /kreis/ texts, the meeting
 * schedule and the public profiles), so it never drifts from the pages.
 */
export async function GET(): Promise<Response> {
  const { tenant, site } = await loadSiteData();
  const def = site.defaultLanguage;
  const url = (lang: string, page = '') => absoluteUrl(site.baseUrl, pagePath(lang, def, page));
  const lines = [`# ${tenant.name}`, ''];
  const lead = site.circle?.texts[def];
  if (lead) lines.push(`> ${lead.what.replace(/\s+/g, ' ').trim()}`, '');

  // The site's default language first, then the others in config order.
  const languages = [def, ...tenant.languages.filter((lang) => lang !== def)];
  for (const lang of languages) {
    const ui = uiStrings(lang);
    const texts = site.circle?.texts[lang];
    lines.push(`## ${texts?.title ?? tenant.name} (${lang})`, '');
    if (texts) {
      lines.push(
        texts.what.replace(/\s+/g, ' ').trim(),
        '',
        `- ${ui.when}: ${formatMeeting(tenant.meetingSchedule, lang)}`,
        `- ${ui.where}: ${texts.where}`,
        `- [${texts.title}](${url(lang, 'kreis')})`,
      );
    }
    lines.push(
      `- [${ui.worksHeading}](${url(lang, 'works')})`,
      `- [${ui.showsHeading}](${url(lang, 'shows')})`,
      '',
    );
  }

  if (site.profiles?.length) {
    lines.push('## Links', '');
    for (const profile of site.profiles) lines.push(`- [${profile.network}](${profile.url})`);
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
