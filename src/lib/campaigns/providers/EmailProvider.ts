export interface EmailPayload {
  to: string;
  from: string;
  fromName: string;
  replyTo?: string;
  subject: string;
  html: string;
  tags?: string[];
  attachments?: { filename: string; content: string; }[];
  idempotencyKey?: string;
}

/**
 * What went wrong, which decides what happens to the rest of the campaign:
 *   recipient — only this address failed; carry on with the others
 *   temporary — sending limit reached or the service is unreachable; stop and try again later
 *   account   — wrong key, sender not allowed, account blocked; stop until someone fixes it
 */
export type EmailErrorScope = 'recipient' | 'temporary' | 'account';

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  scope?: EmailErrorScope;
}

export interface EmailProvider {
  send(payload: EmailPayload): Promise<EmailResult>;
  sendBatch(payloads: EmailPayload[]): Promise<EmailResult[]>;
}
