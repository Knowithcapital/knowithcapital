import { NextRequest, NextResponse } from 'next/server';
import { getIndianReport } from '@/lib/services/indianReportCache';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** GET /api/v1/market-data/india?kind=mf|etf — omit `kind` for everything */
export async function GET(req: NextRequest) {
  try {
    const report = await getIndianReport();
    const kind = req.nextUrl.searchParams.get('kind');
    const data = kind === 'mf' || kind === 'etf'
      ? { ...report, categories: report.categories.filter(c => c.kind === kind) }
      : report;
    return NextResponse.json({ data });
  } catch (error) {
    console.error('[IndianMF] Failed to build report:', error);
    return NextResponse.json({ data: null, error: 'Indian fund data is temporarily unavailable' }, { status: 502 });
  }
}
