import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { prisma } from '@/lib/prisma';

/** Stops a campaign for good. Emails already sent cannot be taken back. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const { count } = await prisma.campaign.updateMany({
      where: { id, status: { in: ['SCHEDULED', 'SENDING', 'PAUSED'] } },
      data: { status: 'CANCELLED', scheduledAt: null },
    });
    if (count === 0) {
      return NextResponse.json({ error: 'This campaign has already finished or was cancelled. Refresh the page.' }, { status: 400 });
    }
    const sent = await prisma.campaignRecipient.count({ where: { campaignId: id, sentAt: { not: null } } });
    await prisma.campaignActivity.create({
      data: { campaignId: id, action: 'CANCELLED', description: sent ? `Cancelled after ${sent} had been sent` : 'Cancelled before anything was sent' },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Campaign Cancel Error]:', error);
    return NextResponse.json({ error: 'Failed to cancel campaign' }, { status: 500 });
  }
}
