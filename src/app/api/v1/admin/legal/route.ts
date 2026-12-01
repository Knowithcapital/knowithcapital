import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import { LEGAL_PAGES } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** GET /api/v1/admin/legal — the saved text of each legal page (empty until the client writes it) */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const rows = await prisma.legalPage.findMany();
    const pages = LEGAL_PAGES.map(p => {
      const row = rows.find(r => r.slug === p.slug);
      return { slug: p.slug, title: row?.title ?? p.title, defaultTitle: p.title, body: row?.body ?? '', updatedAt: row?.updatedAt ?? null, path: p.path };
    });
    return NextResponse.json({ pages });
  } catch (error) {
    console.error('[AdminLegal] List failed:', error);
    return NextResponse.json({ error: 'Legal pages table is not ready. Run `npx prisma db push` (or redeploy) to create it.' }, { status: 500 });
  }
}
