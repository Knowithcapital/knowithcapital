import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST { source: 'clients' }            — copies everyone approved under Client Access
 * POST { rows: [{ name, email }, …] }   — people from an Excel or CSV sheet
 * People already in the Audience are left as they are.
 */
export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await req.json();
    const rows: { name?: string | null; email?: string }[] = body.source === 'clients'
      ? await prisma.approvedClient.findMany({ where: { isActive: true }, select: { name: true, email: true } })
      : Array.isArray(body.rows) ? body.rows : [];

    const people = new Map<string, { firstName: string; lastName: string; email: string }>();
    const invalid: string[] = [];
    for (const r of rows) {
      const email = String(r.email ?? '').trim().toLowerCase();
      if (!EMAIL_RE.test(email)) {
        if (email || r.name) invalid.push(email || String(r.name));
        continue;
      }
      const [firstName = '', ...rest] = String(r.name ?? '').trim().split(/\s+/);
      if (!people.get(email)?.firstName) people.set(email, { firstName, lastName: rest.join(' '), email });
    }
    if (people.size === 0) return NextResponse.json({ error: 'No valid email addresses found' }, { status: 400 });

    const existing = new Set(
      (await prisma.emailContact.findMany({ select: { email: true } })).map(c => c.email.toLowerCase())
    );
    const fresh = [...people.values()].filter(p => !existing.has(p.email));
    const { count } = await prisma.emailContact.createMany({ data: fresh, skipDuplicates: true });
    return NextResponse.json({ success: true, added: count, existing: people.size - count, invalid });
  } catch (error) {
    console.error('[Contacts Import Error]:', error);
    return NextResponse.json({ error: 'Failed to import contacts' }, { status: 500 });
  }
}
