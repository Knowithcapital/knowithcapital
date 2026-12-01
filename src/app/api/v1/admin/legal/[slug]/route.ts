import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import { isLegalSlug, LEGAL_PAGES } from '@/lib/site';

export const dynamic = 'force-dynamic';

const MAX_BODY = 100_000;

/** PUT /api/v1/admin/legal/:slug { title, body } — saves the page; an empty body switches it back to "being finalised" */
export async function PUT(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { slug } = await ctx.params;
  if (!isLegalSlug(slug)) return NextResponse.json({ error: 'Unknown page' }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const text = String(body.body ?? '').replace(/\r\n/g, '\n').trim();
  const title = String(body.title ?? '').trim() || LEGAL_PAGES.find(p => p.slug === slug)!.title;
  if (title.length > 120) return NextResponse.json({ error: 'The title is limited to 120 characters' }, { status: 400 });
  if (text.length > MAX_BODY) return NextResponse.json({ error: `The text is limited to ${MAX_BODY.toLocaleString('en-IN')} characters` }, { status: 400 });

  try {
    const page = await prisma.legalPage.upsert({ where: { slug }, update: { title, body: text }, create: { slug, title, body: text } });
    return NextResponse.json({ success: true, updatedAt: page.updatedAt });
  } catch (error) {
    console.error('[AdminLegal] Save failed:', error);
    return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 500 });
  }
}
