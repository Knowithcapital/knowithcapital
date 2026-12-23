import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const t = await prisma.emailTemplate.findUnique({ where: { id } });
    if (!t) return NextResponse.json({ error: 'Template not found' }, { status: 404 });

    const template = await prisma.emailTemplate.create({
      data: {
        name: `Copy of ${t.name}`,
        description: t.description,
        category: t.category,
        subject: t.subject,
        htmlContent: t.htmlContent,
        jsonContent: t.jsonContent,
        thumbnail: t.thumbnail,
      },
    });
    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error('[Template Duplicate Error]:', error);
    return NextResponse.json({ error: 'Failed to duplicate template' }, { status: 500 });
  }
}
