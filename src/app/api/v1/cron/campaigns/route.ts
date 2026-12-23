import { NextResponse } from 'next/server';
import { runDueCampaigns } from '@/lib/campaigns/sender';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

/** Starts scheduled campaigns and continues unfinished ones. Run every 15 minutes by "schedules" in vercel.json. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  // Without a secret anyone could call this, so on the live site it stays closed
  if (secret ? request.headers.get('authorization') !== `Bearer ${secret}` : process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    return NextResponse.json({ success: true, ...(await runDueCampaigns()) });
  } catch (error) {
    console.error('[Campaign schedule]', error);
    return NextResponse.json({ error: 'Failed to run campaigns' }, { status: 500 });
  }
}
