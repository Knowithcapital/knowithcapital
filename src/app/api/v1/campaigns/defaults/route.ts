import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { DAILY_LIMIT } from '@/lib/campaigns/sender';
import { COMPANY_EMAIL, SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** What the New Campaign form starts with. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ fromName: SITE_NAME, fromEmail: COMPANY_EMAIL, replyTo: COMPANY_EMAIL, dailyLimit: DAILY_LIMIT });
}
