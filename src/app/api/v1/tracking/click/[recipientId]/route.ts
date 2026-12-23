import { after, NextResponse } from 'next/server';
import { emailBaseUrl, isOurClick } from '@/lib/campaigns/links';
import { recordEngagement } from '@/lib/campaigns/tracking';

/** Links in campaign emails pass through here: count the click, then go to the real address. */
export async function GET(req: Request, { params }: { params: Promise<{ recipientId: string }> }) {
  const { recipientId } = await params;
  const { searchParams } = new URL(req.url);
  const url = searchParams.get('url') ?? '';

  // Not a link we made: go to our own home page rather than wherever it points
  if (!/^https?:\/\//i.test(url) || !isOurClick(recipientId, url, searchParams.get('s'))) {
    return NextResponse.redirect(emailBaseUrl());
  }
  after(() => recordEngagement(recipientId, 'CLICKED', url).catch(err => console.error('[Tracking Click Error]:', err)));
  return NextResponse.redirect(url);
}
