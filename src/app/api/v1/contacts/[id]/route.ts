import { requireAdmin } from '@/lib/auth/guards';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const UpdateContactSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().optional(),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')).optional(),
  mobile: z.string().optional().nullable(),
});

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const body = await req.json();
    const data = UpdateContactSchema.parse(body);

    if (data.email) {
      const existing = await prisma.emailContact.findFirst({
        where: { email: data.email, id: { not: id } }
      });
      if (existing) {
        return NextResponse.json({ error: 'Email already in use by another contact' }, { status: 400 });
      }
    }

    const contact = await prisma.emailContact.update({
      where: { id },
      data,
    });

    return NextResponse.json({ contact });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || 'Please check the form' }, { status: 400 });
    }
    console.error('[Contacts PUT Error]:', error);
    return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    
    // Check if used in campaigns
    const inUse = await prisma.campaignRecipient.findFirst({
      where: { contactId: id }
    });

    if (inUse) {
      return NextResponse.json({ error: 'Cannot delete contact because it is part of a campaign.' }, { status: 400 });
    }

    await prisma.emailContact.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Contacts DELETE Error]:', error);
    return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 });
  }
}
