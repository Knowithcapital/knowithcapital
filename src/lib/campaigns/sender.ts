import { prisma } from '@/lib/prisma';
import { parseSender } from '@/lib/email/brevo';
import { COMPANY_EMAIL } from '@/lib/site';
import { findEmailProblems } from './checks';
import { getEmailProvider } from './providers';
import { renderCampaignEmail } from './render';

// ────────────────────────────────────────────────────────────────
// Sending a campaign.
//
//   startCampaign    — checks it, freezes the email and marks it SENDING
//   processCampaign  — sends to everyone still PENDING, in small groups
//   runDueCampaigns  — every 15 minutes: starts scheduled campaigns and
//                      continues any that stopped part-way
//
// Each person is claimed (PENDING → QUEUED) before their email goes out, so two
// runs at the same time can never send to the same person twice.
// ────────────────────────────────────────────────────────────────

/**
 * Most campaign emails in any 24 hours. Brevo's free plan allows 300 a day and the client sign-in codes
 * come out of the same 300, so some are kept back. Raise it with CAMPAIGN_DAILY_LIMIT on a paid plan.
 */
export const DAILY_LIMIT = Math.max(1, Number(process.env.CAMPAIGN_DAILY_LIMIT) || 250);

/** Vercel stops a function after 300 seconds; stop well before that and let the next run continue. */
const TIME_BUDGET_MS = 240_000;
const AT_ONCE = 5;
const CLAIM_EXPIRES_MS = 15 * 60_000;

export const indiaTime = (d: Date) =>
  new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(d);

/** Adds a line to the campaign's timeline, unless the latest line already says the same. */
async function note(campaignId: string, action: string, description: string) {
  const last = await prisma.campaignActivity.findFirst({ where: { campaignId }, orderBy: { createdAt: 'desc' } });
  if (last?.action === action && last.description === description) return;
  await prisma.campaignActivity.create({ data: { campaignId, action, description } });
}

/** Recounts the totals shown on the campaign from its recipients. */
export async function refreshTotals(campaignId: string) {
  const [counts, failed] = await Promise.all([
    prisma.campaignRecipient.aggregate({ where: { campaignId }, _count: { _all: true, sentAt: true, openedAt: true, clickedAt: true } }),
    prisma.campaignRecipient.count({ where: { campaignId, status: 'FAILED' } }),
  ]);
  const c = counts._count;
  // updateMany: does nothing if the campaign has been deleted meanwhile
  await prisma.campaign.updateMany({
    where: { id: campaignId },
    data: { totalRecipients: c._all, totalDelivered: c.sentAt, totalOpened: c.openedAt, totalClicked: c.clickedAt, totalFailed: failed },
  });
  return { sent: c.sentAt, failed };
}

/** Lower-cased addresses (out of those given) that have unsubscribed. */
export async function unsubscribedAmong(emails: string[]): Promise<Set<string>> {
  if (emails.length === 0) return new Set();
  const rows = await prisma.unsubscribe.findMany({
    where: { email: { in: [...new Set(emails.flatMap(e => [e, e.toLowerCase()]))] } },
    select: { email: true },
  });
  return new Set(rows.map(r => r.email.toLowerCase()));
}

/** Why this campaign cannot go out yet, in words for the admin, or null when it can. */
export async function whyNotReady(c: { id: string; subject: string; fromEmail: string }, html: string | null | undefined): Promise<string | null> {
  if (!html) return 'Choose a template for this campaign first.';

  const problems = findEmailProblems(html, c.subject);
  if (problems.length) return problems.join(' ');

  const allowed = parseSender(process.env.OTP_FROM_EMAIL || COMPANY_EMAIL).email.split('@')[1]?.toLowerCase();
  if (allowed && c.fromEmail.split('@')[1]?.toLowerCase() !== allowed) {
    return `"From Email" must end in @${allowed}. Emails from any other address are rejected.`;
  }
  try {
    getEmailProvider();
  } catch (err) {
    return (err as Error).message;
  }
  if ((await prisma.campaignRecipient.count({ where: { campaignId: c.id, status: 'PENDING' } })) === 0) {
    return 'This campaign has nobody to send to. Choose at least one person who has not unsubscribed.';
  }
  return null;
}

/** Moves a draft or a scheduled campaign to SENDING. Returns an error message, or null on success. */
export async function startCampaign(id: string, from: 'DRAFT' | 'SCHEDULED'): Promise<string | null> {
  const campaign = await prisma.campaign.findUnique({ where: { id }, include: { template: true } });
  if (!campaign) return 'Campaign not found';
  // A scheduled campaign sends the email as it was when it was scheduled
  const html = from === 'SCHEDULED' && campaign.renderedHtml ? campaign.renderedHtml : campaign.template?.htmlContent;
  const problem = await whyNotReady(campaign, html);
  if (problem) return problem;

  // Only one caller can win this update, so a double click cannot start it twice
  const won = await prisma.campaign.updateMany({
    where: { id, status: from },
    data: { status: 'SENDING', renderedHtml: html, renderedSubject: campaign.subject, sentAt: new Date() },
  });
  if (won.count === 0) return 'This campaign has already been started or changed. Refresh the page.';

  const { _all: people } = (await prisma.campaignRecipient.aggregate({ where: { campaignId: id, status: 'PENDING' }, _count: { _all: true } }))._count;
  await note(id, 'SENDING_STARTED', `Sending started to ${people} ${people === 1 ? 'person' : 'people'}`);
  return null;
}

/** Sends to everyone still waiting, until done, out of time, over the daily limit, or paused/cancelled. */
export async function processCampaign(id: string, deadline = Date.now() + TIME_BUDGET_MS): Promise<void> {
  const campaign = await prisma.campaign.findUnique({ where: { id } });
  if (!campaign || campaign.status !== 'SENDING' || !campaign.renderedHtml) return;

  // Left over from a run that was cut off. The email may have gone out, so do not risk a second one.
  await prisma.campaignRecipient.updateMany({
    where: { campaignId: id, status: 'QUEUED', updatedAt: { lt: new Date(Date.now() - CLAIM_EXPIRES_MS) } },
    data: { status: 'FAILED', errorMessage: 'Sending was interrupted, so this email may or may not have arrived. It was not sent again, to avoid a duplicate.' },
  });

  const provider = getEmailProvider();
  let halt: { scope: 'temporary' | 'account'; error: string } | null = null;

  while (Date.now() < deadline) {
    const current = await prisma.campaign.findUnique({ where: { id }, select: { status: true } });
    if (current?.status !== 'SENDING') {
      if (current) await refreshTotals(id);
      return; // paused, cancelled or deleted
    }

    const usedToday = await prisma.campaignRecipient.count({ where: { sentAt: { gte: new Date(Date.now() - 24 * 3600_000) } } });
    const room = Math.min(AT_ONCE, DAILY_LIMIT - usedToday);
    const batch = await prisma.campaignRecipient.findMany({
      where: { campaignId: id, status: 'PENDING' },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: Math.max(room, 1),
    });
    if (batch.length === 0) break;
    if (room <= 0) {
      await refreshTotals(id);
      await note(id, 'WAITING', `The daily limit of ${DAILY_LIMIT} campaign emails is used up. The rest will go out by themselves as the limit frees up, within about a day.`);
      return;
    }

    const unsubscribed = await unsubscribedAmong(batch.map(r => r.email));

    await Promise.all(batch.map(async r => {
      const optedOut = unsubscribed.has(r.email.toLowerCase());
      const claim = await prisma.campaignRecipient.updateMany({
        where: { id: r.id, status: 'PENDING' },
        data: { status: optedOut ? 'UNSUBSCRIBED' : 'QUEUED' },
      });
      if (claim.count === 0 || optedOut) return;

      const { html, subject } = renderCampaignEmail({
        html: campaign.renderedHtml!,
        subject: campaign.renderedSubject || campaign.subject,
        campaignName: campaign.name,
        replyTo: campaign.replyTo,
        recipient: r,
        track: true,
      });
      const result = await provider.send({
        to: r.email,
        from: campaign.fromEmail,
        fromName: campaign.fromName,
        replyTo: campaign.replyTo || undefined,
        subject,
        html,
        tags: ['campaign'],
        idempotencyKey: r.id,
      });

      const data = result.success
        ? { status: 'SENT', sentAt: new Date(), errorMessage: null }
        : result.scope === 'recipient'
          ? { status: 'FAILED', errorMessage: result.error || 'Unknown error', retryCount: { increment: 1 } }
          : { status: 'PENDING', errorMessage: null }; // not this person's fault: put them back
      if (!result.success && result.scope !== 'recipient') halt = { scope: result.scope ?? 'temporary', error: result.error || 'Unknown error' };
      await prisma.campaignRecipient.updateMany({ where: { id: r.id }, data });
    }));

    await refreshTotals(id);

    const stop = halt as { scope: 'temporary' | 'account'; error: string } | null;
    if (stop?.scope === 'account') {
      await prisma.campaign.updateMany({ where: { id, status: 'SENDING' }, data: { status: 'PAUSED' } });
      await note(id, 'PAUSED', `Stopped, because the email service refused to send: ${stop.error} Once this is fixed, press Resume. Nobody will get the email twice.`);
      return;
    }
    if (stop) {
      await note(id, 'WAITING', `The email service is not accepting emails right now (${stop.error}). The website will try again by itself every 15 minutes.`);
      return;
    }
  }

  const waiting = await prisma.campaignRecipient.count({ where: { campaignId: id, status: { in: ['PENDING', 'QUEUED'] } } });
  const { sent, failed } = await refreshTotals(id);
  if (waiting > 0) return; // out of time, or another run is finishing the last few

  const status = sent === 0 && failed > 0 ? 'FAILED' : 'COMPLETED';
  const done = await prisma.campaign.updateMany({ where: { id, status: 'SENDING' }, data: { status, completedAt: new Date() } });
  if (done.count) await note(id, status, `Finished. Sent: ${sent}. Failed: ${failed}.`);
}

/** Called every 15 minutes by the Vercel schedule in vercel.json. */
export async function runDueCampaigns() {
  const deadline = Date.now() + TIME_BUDGET_MS;

  const due = await prisma.campaign.findMany({ where: { status: 'SCHEDULED', scheduledAt: { lte: new Date() } }, orderBy: { scheduledAt: 'asc' }, select: { id: true } });
  let started = 0;
  for (const { id } of due) {
    const problem = await startCampaign(id, 'SCHEDULED');
    if (!problem) {
      started++;
      continue;
    }
    const paused = await prisma.campaign.updateMany({ where: { id, status: 'SCHEDULED' }, data: { status: 'PAUSED' } });
    if (paused.count) await note(id, 'PAUSED', `The scheduled time came, but it could not be sent: ${problem}`);
  }

  const sending = await prisma.campaign.findMany({ where: { status: 'SENDING' }, orderBy: { sentAt: 'asc' }, select: { id: true } });
  for (const { id } of sending) {
    if (Date.now() >= deadline) break;
    try {
      await processCampaign(id, deadline);
    } catch (err) {
      console.error(`[Campaigns] Could not process ${id}:`, err);
    }
  }
  return { started, processed: sending.length };
}
