import { COMPANY_ADDRESS, COMPANY_EMAIL, SITE_NAME } from '@/lib/site';

// Name tags such as {{firstName}}. Safe to use in the browser (previews) and on the server (sending).

export interface MergeTagData {
  firstName?: string;
  lastName?: string;
  email?: string;
  campaignName?: string;
  supportEmail?: string;
  unsubscribeUrl?: string;
  viewUrl?: string;
}

/** The tags offered in the template editor. */
export const AVAILABLE_MERGE_TAGS = [
  { tag: '{{firstName}}', label: 'First Name', description: "The person's first name" },
  { tag: '{{lastName}}', label: 'Last Name', description: "The person's surname" },
  { tag: '{{email}}', label: 'Email Address', description: "The person's email" },
  { tag: '{{company}}', label: 'Company', description: 'Knowith Capital' },
  { tag: '{{companyAddress}}', label: 'Office Address', description: 'Our office address' },
  { tag: '{{supportEmail}}', label: 'Our Email', description: 'The reply-to address' },
  { tag: '{{campaignName}}', label: 'Campaign Name', description: 'Name of this campaign' },
  { tag: '{{currentDate}}', label: "Today's Date", description: 'The day it is sent' },
  { tag: '{{currentYear}}', label: 'Year', description: 'The current year' },
];

/** Used in the preview and in test emails. */
export const SAMPLE_PERSON = { firstName: 'Test', lastName: 'User', email: 'test@example.com' };

const TAG_RE = /\{\{\s*(\w+)\s*\}\}/g;

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Fills in the tags. A tag we do not know is removed, so nobody ever receives a raw {{tag}}. */
export function renderMergeTags(text: string, data: MergeTagData, opts: { html: boolean } = { html: true }): string {
  const now = new Date();
  const inIndia = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(now);

  const tags: Record<string, string> = {
    firstname: data.firstName?.trim() || 'Investor',
    lastname: data.lastName?.trim() || '',
    email: data.email || '',
    company: SITE_NAME,
    companyaddress: COMPANY_ADDRESS,
    supportemail: data.supportEmail || COMPANY_EMAIL,
    advisorname: `the ${SITE_NAME} team`,
    campaignname: data.campaignName || '',
    currentdate: inIndia({ day: 'numeric', month: 'long', year: 'numeric' }),
    currentyear: inIndia({ year: 'numeric' }),
    unsubscribe: data.unsubscribeUrl || '#',
    unsubscribeurl: data.unsubscribeUrl || '#',
    viewinbrowser: data.viewUrl || '#',
  };

  return text.replace(TAG_RE, (_, name: string) => {
    const value = tags[name.toLowerCase()] ?? '';
    return opts.html ? escapeHtml(value) : value;
  });
}
