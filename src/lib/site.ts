// One place for facts about the firm that appear on more than one page.
// Change them here (or with the environment variables) and every page follows.

/** The public address of the website, no trailing slash. Used for sitemap, social previews and email links. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://knowithcapital.com').replace(/\/+$/, '');

export const SITE_NAME = 'Knowith Capital';

/** The one contact number for calls and WhatsApp, as shown on the site. Digits-only form is for wa.me links. */
export const PHONE_DISPLAY = '+91 95097 58200';
export const PHONE_DIGITS = '919509758200';
export const WHATSAPP_URL = `https://wa.me/${PHONE_DIGITS}`;

/** The mailbox that campaign emails come from and that replies go to. */
export const COMPANY_EMAIL = 'invest@knowithcapital.com';

/** Office address, shown at the bottom of campaign emails. */
export const COMPANY_ADDRESS = 'Near Jain Digital Mart, Hiran Magri, Udaipur, Rajasthan';

/**
 * AMFI registration number shown in the footer and trust bar.
 * 46498 is the number on Abhinav's own market-cycle pages and results tracker; confirm it is the one
 * to show for Knowith Capital, or set NEXT_PUBLIC_ARN.
 */
export const ARN = process.env.NEXT_PUBLIC_ARN || '46498';

/** Legal pages that the client edits in Admin → Legal Pages. */
export const LEGAL_PAGES = [
  { slug: 'privacy', title: 'Privacy Policy', path: '/privacy' },
  { slug: 'terms', title: 'Terms of Service', path: '/terms' },
  { slug: 'disclosures', title: 'Disclosures', path: '/disclosures' },
] as const;

export type LegalSlug = (typeof LEGAL_PAGES)[number]['slug'];

export const isLegalSlug = (v: unknown): v is LegalSlug => LEGAL_PAGES.some(p => p.slug === v);

/** The kinds of form listed on the Forms page, in display order. */
export const FORM_CATEGORIES = ['KYC', 'Transfer', 'Transmission', 'Transaction', 'Other'] as const;
export type FormCategory = (typeof FORM_CATEGORIES)[number];
