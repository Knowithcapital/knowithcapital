import { EmailProvider, EmailPayload, EmailResult, EmailErrorScope } from './EmailProvider';
import { BrevoError, sendBrevoEmail } from '@/lib/email/brevo';

function errorScope(err: unknown): EmailErrorScope {
  // No answer at all (timeout, connection dropped)
  if (!(err instanceof BrevoError)) return 'temporary';
  const { status, code = '', message } = err;
  if (status === 402 || status === 429 || status >= 500 || code === 'not_enough_credits' || /credits|quota|limit/i.test(message)) return 'temporary';
  if (status === 401 || status === 403 || /unauthorized|permission_denied|account_under_validation/.test(code) || /sender|api.?key|ip address/i.test(message)) return 'account';
  return 'recipient';
}

export class BrevoProvider implements EmailProvider {
  constructor(private apiKey: string) {}

  async send(payload: EmailPayload): Promise<EmailResult> {
    try {
      const messageId = await sendBrevoEmail(this.apiKey, {
        from: { name: payload.fromName, email: payload.from },
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        replyTo: payload.replyTo,
        tags: payload.tags,
        attachments: payload.attachments,
        idempotencyKey: payload.idempotencyKey,
      });
      return { success: true, messageId };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error occurred', scope: errorScope(err) };
    }
  }

  async sendBatch(payloads: EmailPayload[]): Promise<EmailResult[]> {
    const results: EmailResult[] = [];
    for (const payload of payloads) {
      results.push(await this.send(payload));
      // Small delay to stay well inside Brevo's rate limits
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return results;
  }
}
