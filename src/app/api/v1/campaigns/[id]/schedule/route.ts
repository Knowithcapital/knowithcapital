import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guards';
import { indiaTime, whyNotReady } from '@/lib/campaigns/sender';
import { prisma } from '@/lib/prisma';

const ScheduleBody = z.object({ scheduledAt: z.iso.datetime({ offset: true, error: 'Choose a date and a time' }) });

/** Schedules a draft. The email is frozen as it is now, so later template edits do not change it. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const when = new Date(ScheduleBody.parse(await req.json()).scheduledAt);
    if (when <= new Date()) return NextResponse.json({ error: 'Choose a date and time in the future' }, { status: 400 });

    const campaign = await prisma.campaign.findUnique({ where: { id }, include: { template: true } });
    if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    if (campaign.status !== 'DRAFT') return NextResponse.json({ error: 'Only a draft can be scheduled' }, { status: 400 });

    const html = campaign.template?.htmlContent;
    const problem = await whyNotReady(campaign, html);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });

    const { count } = await prisma.campaign.updateMany({
      where: { id, status: 'DRAFT' },
      data: { status: 'SCHEDULED', scheduledAt: when, renderedHtml: html, renderedSubject: campaign.subject },
    });
    if (count === 0) return NextResponse.json({ error: 'This campaign has just changed. Refresh the page.' }, { status: 409 });
    await prisma.campaignActivity.create({ data: { campaignId: id, action: 'SCHEDULED', description: `Scheduled for ${indiaTime(when)} (India time)` } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message }, { status: 400 });
    console.error('[Campaign Schedule Error]:', error);
    return NextResponse.json({ error: 'Failed to schedule campaign' }, { status: 500 });
  }
}
