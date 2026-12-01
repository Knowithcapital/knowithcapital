import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import { deleteFiles, isStoredFileUrl } from '@/lib/storage';
import { FORM_CATEGORIES } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * PATCH /api/v1/admin/forms/:id — change the title, description, category, visibility, or replace the file
 * ({ fileUrl, fileName }); the replaced file is deleted from storage.
 */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));

  const data: { title?: string; description?: string | null; category?: string; isActive?: boolean; fileUrl?: string; fileName?: string } = {};
  if (typeof body.title === 'string') {
    const t = body.title.trim();
    if (!t || t.length > 200) return NextResponse.json({ error: 'Title must be 1–200 characters' }, { status: 400 });
    data.title = t;
  }
  if (typeof body.description === 'string') {
    const d = body.description.trim();
    if (d.length > 500) return NextResponse.json({ error: 'The description is limited to 500 characters' }, { status: 400 });
    data.description = d || null;
  }
  if (typeof body.category === 'string' && (FORM_CATEGORIES as readonly string[]).includes(body.category)) data.category = body.category;
  if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
  if (typeof body.fileUrl === 'string') {
    if (!isStoredFileUrl(body.fileUrl)) return NextResponse.json({ error: 'Upload the form file first' }, { status: 400 });
    data.fileUrl = body.fileUrl;
    data.fileName = String(body.fileName ?? 'form.pdf').slice(0, 200);
  }

  try {
    const before = data.fileUrl ? await prisma.siteForm.findUnique({ where: { id }, select: { fileUrl: true } }) : null;
    const form = await prisma.siteForm.update({ where: { id }, data });
    if (before && before.fileUrl !== form.fileUrl) await deleteFiles([before.fileUrl]);
    return NextResponse.json({ success: true, form });
  } catch {
    return NextResponse.json({ error: 'Form not found' }, { status: 404 });
  }
}

/** DELETE — removes the form and its file */
export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await ctx.params;
  const form = await prisma.siteForm.findUnique({ where: { id }, select: { fileUrl: true } });
  await prisma.siteForm.deleteMany({ where: { id } });
  if (form) await deleteFiles([form.fileUrl]);
  return NextResponse.json({ success: true });
}
