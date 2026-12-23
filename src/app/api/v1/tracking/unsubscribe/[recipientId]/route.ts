import { prisma } from '@/lib/prisma';
import { readUnsubscribeToken } from '@/lib/campaigns/links';
import { publicPage } from '@/lib/campaigns/publicPage';
import { TEST_RECIPIENT } from '@/lib/campaigns/render';
import { escapeHtml } from '@/lib/campaigns/utils/mergeTagEngine';

type Ctx = { params: Promise<{ recipientId: string }> };

async function whoIs(req: Request, recipientId: string) {
  const recipient = await prisma.campaignRecipient.findUnique({ where: { id: recipientId } });
  // The campaign may have been deleted since; the link itself still knows the address
  const email = (recipient?.email ?? readUnsubscribeToken(new URL(req.url).searchParams.get('t')))?.toLowerCase() ?? null;
  return { recipient, email };
}

const testPage = () => publicPage('This was a test email', '<p>The Unsubscribe link works. Nobody was unsubscribed, because this was only a test.</p>');
const unknownPage = () => publicPage('This link is not complete', '<p>Please reply to the email with the word &ldquo;unsubscribe&rdquo; and we will take you off the list.</p>', 404);
const errorPage = () => publicPage('Something went wrong', '<p>Please try again in a few minutes.</p>', 500);

/** Asks first. Mail scanners open every link in an email, and that must not unsubscribe anyone. */
export async function GET(req: Request, { params }: Ctx) {
  try {
    const { recipientId } = await params;
    if (recipientId === TEST_RECIPIENT) return testPage();
    const { email } = await whoIs(req, recipientId);
    if (!email) return unknownPage();
    return publicPage('Unsubscribe?', `<p>Stop sending our newsletters and updates to <b>${escapeHtml(email)}</b>?</p><form method="post"><button type="submit">Yes, unsubscribe me</button></form>`);
  } catch (error) {
    console.error('[Unsubscribe Error]:', error);
    return errorPage();
  }
}

export async function POST(req: Request, { params }: Ctx) {
  try {
    const { recipientId } = await params;
    if (recipientId === TEST_RECIPIENT) return testPage();
    const { recipient, email } = await whoIs(req, recipientId);
    if (!email) return unknownPage();

    await prisma.unsubscribe.upsert({
      where: { email },
      create: { email, reason: 'Clicked Unsubscribe in an email', campaignId: recipient?.campaignId },
      update: {},
    });
    if (recipient && recipient.status !== 'UNSUBSCRIBED') {
      await prisma.campaignRecipient.update({ where: { id: recipient.id }, data: { status: 'UNSUBSCRIBED' } });
      await prisma.emailEvent.create({ data: { campaignId: recipient.campaignId, recipientId: recipient.id, eventType: 'UNSUBSCRIBED' } });
    }
    return publicPage('You are unsubscribed', `<p><b>${escapeHtml(email)}</b> will not get any more newsletters or updates from us. If you are a client, your sign-in codes will still reach you.</p>`);
  } catch (error) {
    console.error('[Unsubscribe Error]:', error);
    return errorPage();
  }
}
