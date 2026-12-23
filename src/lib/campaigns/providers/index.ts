import { EmailProvider } from './EmailProvider';
import { BrevoProvider } from './BrevoProvider';
import { ConsoleProvider } from './ConsoleProvider';

let providerInstance: EmailProvider | null = null;

export function getEmailProvider(): EmailProvider {
  if (providerInstance) return providerInstance;

  const brevoApiKey = process.env.BREVO_API_KEY;

  if (brevoApiKey) {
    providerInstance = new BrevoProvider(brevoApiKey);
  } else if (process.env.NODE_ENV === 'production') {
    // Never pretend: the console provider reports success without sending anything
    throw new Error('Email sending is not set up on the website (BREVO_API_KEY is missing).');
  } else {
    console.warn('BREVO_API_KEY not found in environment variables. Falling back to ConsoleProvider.');
    providerInstance = new ConsoleProvider();
  }

  return providerInstance;
}
