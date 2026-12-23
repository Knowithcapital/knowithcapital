import { after, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { processCampaign, startCampaign } from '@/lib/campaigns/sender';

export const maxDuration = 300;

/** Starts a draft. The emails go out after this answer, so the page does not have to wait for them. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const problem = await startCampaign(id, 'DRAFT');
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });

    // If this run is cut off, the 15-minute schedule continues it
    after(() => processCampaign(id).catch(err => console.error(`[Campaign Send Error] ${id}:`, err)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Campaign Send Error]:', error);
    return NextResponse.json({ error: 'Failed to send campaign' }, { status: 500 });
  }
}
