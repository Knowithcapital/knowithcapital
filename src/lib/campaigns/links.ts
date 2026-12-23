import crypto from 'crypto';
import { authSecret } from '@/lib/auth/session';
import { SITE_URL } from '@/lib/site';

// Addresses that go inside campaign emails. They are clicked days later by people who are not
// signed in, so each one carries what it needs and is signed or encrypted.

/**
 * The address of this deployment. On Vercel this is the project's own production domain, which stays
 * right even while knowithcapital.com still points at another website.
 */
export function emailBaseUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  if (process.env.NODE_ENV !== 'production') return `http://localhost:${process.env.PORT || 3000}`;
  return SITE_URL;
}

const signClick = (recipientId: string, url: string) =>
  crypto.createHmac('sha256', authSecret()).update(`click:${recipientId}:${url}`).digest('base64url').slice(0, 27);

export function clickUrl(recipientId: string, url: string): string {
  return `${emailBaseUrl()}/api/v1/tracking/click/${recipientId}?${new URLSearchParams({ url, s: signClick(recipientId, url) })}`;
}

/** Only addresses that we put in an email ourselves pass, so the link cannot be used to send people elsewhere. */
export function isOurClick(recipientId: string, url: string, signature: string | null): boolean {
  const expected = Buffer.from(signClick(recipientId, url));
  const given = Buffer.from(signature ?? '');
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

export const openPixelUrl = (recipientId: string) => `${emailBaseUrl()}/api/v1/tracking/open/${recipientId}`;
export const viewUrl = (recipientId: string) => `${emailBaseUrl()}/api/v1/tracking/view/${recipientId}`;

const emailKey = () => crypto.createHash('sha256').update(`unsubscribe:${authSecret()}`).digest();

/** The link holds the address in encrypted form, so it keeps working after the campaign is deleted. */
export function unsubscribeUrl(recipientId: string, email: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', emailKey(), iv);
  const sealed = Buffer.concat([iv, cipher.update(email.toLowerCase(), 'utf8'), cipher.final(), cipher.getAuthTag()]);
  return `${emailBaseUrl()}/api/v1/tracking/unsubscribe/${recipientId}?t=${sealed.toString('base64url')}`;
}

export function readUnsubscribeToken(token: string | null): string | null {
  if (!token) return null;
  try {
    const raw = Buffer.from(token, 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', emailKey(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(-16));
    return Buffer.concat([decipher.update(raw.subarray(12, -16)), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}
