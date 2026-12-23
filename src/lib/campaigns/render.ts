import { SITE_NAME, SITE_URL, COMPANY_ADDRESS } from '@/lib/site';
import { clickUrl, emailBaseUrl, openPixelUrl, unsubscribeUrl, viewUrl } from './links';
import { escapeHtml, renderMergeTags } from './utils/mergeTagEngine';

export interface RenderInput {
  html: string;
  subject: string;
  campaignName: string;
  replyTo?: string | null;
  recipient: { id: string; email: string; name?: string | null };
  /** Off for test emails and for "View in browser", so they do not count as opens or clicks. */
  track: boolean;
}

/** Recipient id used in test emails; the pages behind its links explain that it was only a test. */
export const TEST_RECIPIENT = 'test';

// Emails designed in the template editor have no footer of their own, and every campaign must offer a way out
const FOOTER = `
<div style="max-width:600px;margin:0 auto;padding:20px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#6b7280;">
  <p style="margin:0 0 6px;">${SITE_NAME}, ${COMPANY_ADDRESS}</p>
  <p style="margin:0;"><a href="{{unsubscribe}}" style="color:#6b7280;">Unsubscribe</a> &nbsp;|&nbsp; <a href="{{viewInBrowser}}" style="color:#6b7280;">View in browser</a></p>
</div>`;

const OWN_SITE = new RegExp(`(\\b(?:href|src)\\s*=\\s*["'])https?://(?:www\\.)?${new URL(SITE_URL).host.replace(/^www\./, '').replaceAll('.', '\\.')}(?=[/"'?#])`, 'gi');

const beforeBodyEnd = (html: string, extra: string) => {
  const at = html.toLowerCase().lastIndexOf('</body>');
  return at < 0 ? html + extra : html.slice(0, at) + extra + html.slice(at);
};

const unescapeAttr = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/** The exact email one person receives. */
export function renderCampaignEmail(input: RenderInput): { html: string; subject: string } {
  const { recipient } = input;
  const [firstName = '', ...rest] = (recipient.name ?? '').trim().split(/\s+/);
  const base = emailBaseUrl();

  const data = {
    firstName,
    lastName: rest.join(' '),
    email: recipient.email,
    campaignName: input.campaignName,
    supportEmail: input.replyTo || undefined,
    unsubscribeUrl: unsubscribeUrl(recipient.id, recipient.email),
    viewUrl: viewUrl(recipient.id),
  };

  let html = input.html;
  if (!/\{\{\s*unsubscribe(url)?\s*\}\}/i.test(html)) html = beforeBodyEnd(html, FOOTER);
  html = renderMergeTags(html, data);
  // Links and pictures of our own site follow this deployment: knowithcapital.com may still show the old website
  html = html.replace(OWN_SITE, (_, start: string) => start + base);

  if (input.track) {
    html = html.replace(/(<a\b[^>]*?\bhref\s*=\s*)(?:"(https?:[^"]*)"|'(https?:[^']*)')/gi, (whole, start: string, dq?: string, sq?: string) => {
      const url = unescapeAttr((dq ?? sq)!);
      return url.startsWith(`${base}/api/v1/tracking/`) ? whole : `${start}"${escapeHtml(clickUrl(recipient.id, url))}"`;
    });
    html = beforeBodyEnd(html, `<img src="${openPixelUrl(recipient.id)}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;" />`);
  }

  return { html, subject: renderMergeTags(input.subject, data, { html: false }).replace(/\s+/g, ' ').trim() };
}
