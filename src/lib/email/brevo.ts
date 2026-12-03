/**
 * Minimal Brevo (transactional email) client. Uses the HTTP API directly, so no SDK is needed.
 * Docs: https://developers.brevo.com/reference/sendtransacemail
 */

export interface BrevoEmail {
  from: { name?: string; email: string };
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  tags?: string[];
  /** content must be base64 */
  attachments?: { filename: string; content: string }[];
}

/** Accepts "Name <a@b.com>" or "a@b.com". */
export function parseSender(value: string): { name?: string; email: string } {
  const m = value.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  if (m) return { name: m[1].trim() || undefined, email: m[2].trim() };
  return { email: value.trim() };
}

/** Sends one email. Returns the Brevo message id; throws with Brevo's message on failure. */
export async function sendBrevoEmail(apiKey: string, mail: BrevoEmail): Promise<string | undefined> {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: mail.from,
      to: [{ email: mail.to }],
      subject: mail.subject,
      htmlContent: mail.html,
      ...(mail.text ? { textContent: mail.text } : {}),
      ...(mail.replyTo ? { replyTo: { email: mail.replyTo } } : {}),
      ...(mail.tags?.length ? { tags: mail.tags } : {}),
      ...(mail.attachments?.length
        ? { attachment: mail.attachments.map(a => ({ name: a.filename, content: a.content })) }
        : {}),
    }),
  });

  const body: { message?: string; messageId?: string } = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.message || `Brevo error ${res.status}`);
  return body?.messageId;
}
