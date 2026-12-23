import { prisma } from '@/lib/prisma';
import { refreshTotals } from './sender';

/** Records the first open or click of one recipient. A click also counts as an open: many inboxes hide the open signal. */
export async function recordEngagement(recipientId: string, type: 'OPENED' | 'CLICKED', url?: string) {
  const recipient = await prisma.campaignRecipient.findUnique({ where: { id: recipientId } });
  if (!recipient) return;
  const now = new Date();

  const opened = await prisma.campaignRecipient.updateMany({ where: { id: recipientId, openedAt: null }, data: { openedAt: now } });
  const clicked = type === 'CLICKED'
    ? await prisma.campaignRecipient.updateMany({ where: { id: recipientId, clickedAt: null }, data: { clickedAt: now } })
    : { count: 0 };
  // The status only moves forward, and never away from UNSUBSCRIBED
  await prisma.campaignRecipient.updateMany({
    where: { id: recipientId, status: { in: type === 'CLICKED' ? ['SENT', 'OPENED'] : ['SENT'] } },
    data: { status: type },
  });

  if (type === 'CLICKED' || opened.count) {
    await prisma.emailEvent.create({
      data: { campaignId: recipient.campaignId, recipientId, eventType: type, metadata: url ? JSON.stringify({ url }) : null },
    });
  }
  if (opened.count || clicked.count) await refreshTotals(recipient.campaignId);
}
