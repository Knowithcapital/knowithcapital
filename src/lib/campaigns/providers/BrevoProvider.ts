import { EmailProvider, EmailPayload, EmailResult } from './EmailProvider';
import { sendBrevoEmail } from '@/lib/email/brevo';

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
      });
      return { success: true, messageId };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error occurred' };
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
