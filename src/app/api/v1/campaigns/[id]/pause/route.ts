import { after, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { processCampaign } from '@/lib/campaigns/sender';
import { prisma } from '@/lib/prisma';

export const maxDuration = 300;

/** Pauses a scheduled or sending campaign, or resumes a paused one. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const campaign = await prisma.campaign.findUnique({ where: { id } });
    if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });

    const paused = campaign.status === 'PAUSED';
    if (!paused && campaign.status !== 'SENDING' && campaign.status !== 'SCHEDULED') {
      return NextResponse.json({ error: 'Only a scheduled or sending campaign can be paused' }, { status: 400 });
    }

    // sentAt is set when sending starts: if it had started, carry on; if not, go back to waiting for its time
    const next = !paused ? 'PAUSED' : campaign.sentAt ? 'SENDING' : 'SCHEDULED';
    const { count } = await prisma.campaign.updateMany({ where: { id, status: campaign.status }, data: { status: next } });
    if (count === 0) return NextResponse.json({ error: 'This campaign has just changed. Refresh the page.' }, { status: 409 });

    await prisma.campaignActivity.create({
      data: {
        campaignId: id,
        action: paused ? 'RESUMED' : 'PAUSED',
        description: paused ? 'Campaign resumed' : campaign.status === 'SENDING' ? 'Paused while sending' : 'Scheduled campaign paused',
      },
    });
    if (next === 'SENDING') after(() => processCampaign(id).catch(err => console.error(`[Campaign Resume Error] ${id}:`, err)));
    return NextResponse.json({ success: true, status: next });
  } catch (error) {
    console.error('[Campaign Pause Error]:', error);
    return NextResponse.json({ error: 'Failed to pause/resume campaign' }, { status: 500 });
  }
}
