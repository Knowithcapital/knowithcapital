import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guards';
import { getEmailProvider } from '@/lib/campaigns/providers';
import { renderCampaignEmail, TEST_RECIPIENT } from '@/lib/campaigns/render';
import { SAMPLE_PERSON } from '@/lib/campaigns/utils/mergeTagEngine';
import { prisma } from '@/lib/prisma';

const TestEmailBody = z.object({ email: z.email('Enter a valid email address') });

/** Sends one real copy of the campaign to the address given. It does not count in the results. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const { email } = TestEmailBody.parse(await req.json());

    const campaign = await prisma.campaign.findUnique({ where: { id }, include: { template: true } });
    if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    const source = campaign.renderedHtml || campaign.template?.htmlContent;
    if (!source) return NextResponse.json({ error: 'Choose a template for this campaign first' }, { status: 400 });

    const { html, subject } = renderCampaignEmail({
      html: source,
      subject: campaign.subject,
      campaignName: campaign.name,
      replyTo: campaign.replyTo,
      recipient: { id: TEST_RECIPIENT, email, name: `${SAMPLE_PERSON.firstName} ${SAMPLE_PERSON.lastName}` },
      track: false,
    });
    const result = await getEmailProvider().send({
      to: email,
      from: campaign.fromEmail,
      fromName: campaign.fromName,
      replyTo: campaign.replyTo || undefined,
      subject: `[TEST] ${subject}`,
      html,
    });
    if (!result.success) return NextResponse.json({ error: `The test email was not sent: ${result.error}` }, { status: 502 });

    await prisma.campaignActivity.create({ data: { campaignId: id, action: 'TEST_SENT', description: `Test email sent to ${email}` } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message }, { status: 400 });
    console.error('[Test Email Error]:', error);
    return NextResponse.json({ error: error instanceof Error && /not set up/.test(error.message) ? error.message : 'Failed to send test email' }, { status: 500 });
  }
}
