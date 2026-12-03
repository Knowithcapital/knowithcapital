import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guards';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * GET /api/v1/admin/clients?q=&page=&pageSize= — approved client emails, one page at a time.
 * Without `page` the whole list is returned (used by the report upload picker).
 * `total` / `active` count everyone; `matched` counts the rows that fit the search.
 */
export async function GET(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const params = req.nextUrl.searchParams;
  const q = params.get('q')?.trim();
  const where = q
    ? { OR: [{ email: { contains: q, mode: 'insensitive' as const } }, { name: { contains: q, mode: 'insensitive' as const } }] }
    : {};
  const paged = params.has('page');
  const pageSize = Math.min(Math.max(parseInt(params.get('pageSize') || '25', 10) || 25, 1), 100);
  const page = Math.max(parseInt(params.get('page') || '1', 10) || 1, 1);

  const pageArgs: { skip?: number; take: number } = paged ? { skip: (page - 1) * pageSize, take: pageSize } : { take: 5000 };

  const [clients, matched, total, active] = await Promise.all([
    prisma.approvedClient.findMany({
      where,
      orderBy: [{ name: 'asc' }, { email: 'asc' }],
      ...pageArgs,
    }),
    prisma.approvedClient.count({ where }),
    prisma.approvedClient.count(),
    prisma.approvedClient.count({ where: { isActive: true } }),
  ]);
  return NextResponse.json({ clients, matched, total, active, page: paged ? page : 1, pageSize: paged ? pageSize : matched });
}

/** POST /api/v1/admin/clients — { name?, email } (single add) or { rows: [{ name, email }] } (bulk import) */
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await req.json();
  const rows: { name?: string; email?: string }[] = Array.isArray(body.rows) ? body.rows : [body];

  const valid = new Map<string, string | null>();
  const invalid: string[] = [];
  for (const r of rows) {
    const email = String(r.email ?? '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      if (email || r.name) invalid.push(email || String(r.name));
      continue;
    }
    // Duplicate rows for the same email keep the first non-empty name
    valid.set(email, valid.get(email) || String(r.name ?? '').trim() || null);
  }

  if (valid.size === 0) {
    return NextResponse.json({ error: 'No valid email addresses found', invalid }, { status: 400 });
  }

  const existing = new Set(
    (await prisma.approvedClient.findMany({ where: { email: { in: [...valid.keys()] } }, select: { email: true } })).map(c => c.email)
  );

  // New emails are added; existing ones are re-activated and their name refreshed if provided
  await prisma.$transaction([
    prisma.approvedClient.createMany({
      data: [...valid].filter(([e]) => !existing.has(e)).map(([email, name]) => ({ email, name })),
      skipDuplicates: true,
    }),
    ...[...valid].filter(([e]) => existing.has(e)).map(([email, name]) =>
      prisma.approvedClient.update({ where: { email }, data: { isActive: true, ...(name ? { name } : {}) } })
    ),
  ]);

  return NextResponse.json({
    success: true,
    added: [...valid.keys()].filter(e => !existing.has(e)).length,
    updated: [...valid.keys()].filter(e => existing.has(e)).length,
    invalid,
  });
}
