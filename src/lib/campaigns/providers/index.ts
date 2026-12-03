import { EmailProvider } from './EmailProvider';
import { BrevoProvider } from './BrevoProvider';
import { ConsoleProvider } from './ConsoleProvider';

let providerInstance: EmailProvider | null = null;

export function getEmailProvider(): EmailProvider {
  if (providerInstance) return providerInstance;

  const brevoApiKey = process.env.BREVO_API_KEY;

  if (brevoApiKey) {
    providerInstance = new BrevoProvider(brevoApiKey);
  } else {
    console.warn('BREVO_API_KEY not found in environment variables. Falling back to ConsoleProvider.');
    providerInstance = new ConsoleProvider();
  }

  return providerInstance;
}
