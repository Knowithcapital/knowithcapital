// Things that must be put right before an email goes to real people.
// Used in the browser (the wizard's preview step) and again on the server when sending.

/** Made-up figures and unfinished lines in the ready-made templates. */
const SAMPLE_TEXT = [
  { find: '+12.4%', say: 'the sample figure "+12.4%"' },
  { find: '>85</div>', say: 'the sample health score "85"' },
  { find: 'Date & Time TBD', say: '"Date & Time TBD"' },
  { find: 'Date &amp; Time TBD', say: '"Date & Time TBD"' },
  { find: '3 actionable recommendations', say: 'the sample line "3 actionable recommendations"' },
  { find: 'Virtual / In-Person', say: '"Virtual / In-Person"' },
];

const stripTags = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

/** Plain-English problems with an email, or an empty list when it is ready to send. */
export function findEmailProblems(html: string, subject = ''): string[] {
  const problems: string[] = [];
  const body = html.replace(/<style[\s\S]*?<\/style>/gi, '');

  if (!stripTags(body) && !/<img/i.test(body)) problems.push('The email is empty.');

  for (const m of body.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = (/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(m[1]) ?? []).slice(1).find(v => v !== undefined)?.trim() ?? '';
    if (/^\{\{\s*\w+\s*\}\}$/.test(href) || /^(https?:\/\/[^\s/]+\.[^\s]+|mailto:\S+|tel:\S+)$/i.test(href)) continue;
    problems.push(`The button or link "${stripTags(m[2]) || 'image'}" does not go anywhere yet. Add its web address, starting with https://`);
  }

  // Older templates used this address, which is not our website
  if (/href\s*=\s*["']https?:\/\/(www\.)?knowith\.com(?=[/"'?#])/i.test(body)) {
    problems.push('A button or link opens knowith.com, which is not your website. Change it to a page on knowithcapital.com.');
  }

  for (const line of new Set(SAMPLE_TEXT.filter(s => body.includes(s.find)).map(s => s.say))) {
    problems.push(`Replace ${line} with real information.`);
  }
  for (const m of new Set([...`${subject} ${stripTags(body)}`.matchAll(/\[(?:Write|Add)[^\]]*\]/g)].map(x => x[0]))) {
    problems.push(`Replace the placeholder "${m}".`);
  }
  if (/<img[^>]+src\s*=\s*["']data:/i.test(body)) {
    problems.push('A picture is saved inside the email, and most inboxes will not show it. Remove it and upload it again in the template editor.');
  }
  return [...new Set(problems)];
}
