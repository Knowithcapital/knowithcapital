import { requireAdmin } from '@/lib/auth/guards';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { unsubscribedAmong } from '@/lib/campaigns/sender';

export const dynamic = 'force-dynamic';
import { z } from 'zod';

const ContactSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().default(''),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  mobile: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    
    const where = search ? {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' as const } },
        { lastName: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } }
      ]
    } : {};

    const contacts = await prisma.emailContact.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const optedOut = await unsubscribedAmong(contacts.map(c => c.email));
    return NextResponse.json({ contacts: contacts.map(c => ({ ...c, unsubscribed: optedOut.has(c.email.toLowerCase()) })) });
  } catch (error) {
    console.error('[Contacts GET Error]:', error);
    return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await req.json();
    const data = ContactSchema.parse(body);

    // Check for existing email
    const existing = await prisma.emailContact.findUnique({
      where: { email: data.email }
    });

    if (existing) {
      return NextResponse.json({ error: 'A contact with this email already exists' }, { status: 400 });
    }

    const contact = await prisma.emailContact.create({
      data,
    });

    return NextResponse.json({ contact }, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || 'Please check the form' }, { status: 400 });
    }
    console.error('[Contacts POST Error]:', error);
    return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 });
  }
}
