import { after } from 'next/server';
import { recordEngagement } from '@/lib/campaigns/tracking';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

/** The invisible 1×1 picture in campaign emails: loading it means the email was opened. */
export async function GET(req: Request, { params }: { params: Promise<{ recipientId: string }> }) {
  const { recipientId } = await params;
  // after(): on Vercel, work that is not awaited is dropped once the answer is sent
  after(() => recordEngagement(recipientId, 'OPENED').catch(err => console.error('[Tracking Open Error]:', err)));

  return new Response(PIXEL, {
    headers: { 'Content-Type': 'image/gif', 'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate' },
  });
}
