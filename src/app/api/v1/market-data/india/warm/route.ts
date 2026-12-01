import { NextResponse } from 'next/server';
import { getIndianReport } from '@/lib/services/indianReportCache';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET /api/v1/market-data/india/warm — Vercel Cron, ten minutes after the 6 AM (IST) market-data refresh.
 * Builds today's Indian fund report so the first visitor of the day does not wait 15–30 seconds for it.
 * Protected by CRON_SECRET, like the other cron route.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && request.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const started = Date.now();
  try {
    const report = await getIndianReport();
    return NextResponse.json({ success: true, navDate: report.navDate, categories: report.categories.length, ms: Date.now() - started });
  } catch (error) {
    console.error('[IndianWarm] Failed:', error);
    return NextResponse.json({ success: false, error: 'Could not build the report' }, { status: 502 });
  }
}
