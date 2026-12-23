import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { unsubscribedAmong } from '@/lib/campaigns/sender';
import { prisma } from '@/lib/prisma';

/** Copies a campaign and its people (except those who unsubscribed) into a new draft. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: { recipients: { select: { contactId: true, email: true, name: true } } },
    });
    if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });

    const optedOut = await unsubscribedAmong(campaign.recipients.map(r => r.email));
    const people = campaign.recipients.filter(r => !optedOut.has(r.email.toLowerCase()));

    const copy = await prisma.campaign.create({
      data: {
        name: `Copy of ${campaign.name}`,
        subject: campaign.subject,
        description: campaign.description,
        templateId: campaign.templateId,
        fromName: campaign.fromName,
        fromEmail: campaign.fromEmail,
        replyTo: campaign.replyTo,
        tags: campaign.tags,
        status: 'DRAFT',
        totalRecipients: people.length,
        recipients: { createMany: { data: people } },
        activities: { create: { action: 'CREATED', description: `Copied from "${campaign.name}"` } },
      },
    });
    return NextResponse.json({ campaign: copy }, { status: 201 });
  } catch (error) {
    console.error('[Campaign Duplicate Error]:', error);
    return NextResponse.json({ error: 'Failed to duplicate campaign' }, { status: 500 });
  }
}
