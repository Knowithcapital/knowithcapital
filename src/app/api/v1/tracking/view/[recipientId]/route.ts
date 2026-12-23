import { prisma } from '@/lib/prisma';
import { publicPage } from '@/lib/campaigns/publicPage';
import { renderCampaignEmail, TEST_RECIPIENT } from '@/lib/campaigns/render';

/** "View in browser": the same email as a web page. The recipient id in the link cannot be guessed. */
export async function GET(req: Request, { params }: { params: Promise<{ recipientId: string }> }) {
  try {
    const { recipientId } = await params;
    if (recipientId === TEST_RECIPIENT) {
      return publicPage('This was a test email', '<p>The View in browser link works. In the real email it opens the person&rsquo;s own copy.</p>');
    }
    const recipient = await prisma.campaignRecipient.findUnique({ where: { id: recipientId }, include: { campaign: true } });
    if (!recipient?.sentAt || !recipient.campaign.renderedHtml) {
      return publicPage('This email is no longer available', '<p>It may have been removed.</p>', 404);
    }
    const { html } = renderCampaignEmail({
      html: recipient.campaign.renderedHtml,
      subject: recipient.campaign.renderedSubject || recipient.campaign.subject,
      campaignName: recipient.campaign.name,
      replyTo: recipient.campaign.replyTo,
      recipient,
      track: false,
    });
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex',
        // An email never needs scripts; block them in case a template contains one
        'Content-Security-Policy': "script-src 'none'; object-src 'none'; base-uri 'none'",
      },
    });
  } catch (error) {
    console.error('[View Email Error]:', error);
    return publicPage('Something went wrong', '<p>Please try again in a few minutes.</p>', 500);
  }
}
