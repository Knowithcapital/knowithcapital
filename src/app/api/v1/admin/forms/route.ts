import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import { isStoredFileUrl } from '@/lib/storage';
import { FORM_CATEGORIES, type FormCategory } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** GET /api/v1/admin/forms — every form (shown or hidden) */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const forms = await prisma.siteForm.findMany({ orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }] });
    return NextResponse.json({ forms });
  } catch (error) {
    console.error('[AdminForms] List failed:', error);
    return NextResponse.json({ error: 'Forms table is not ready. Run `npx prisma db push` (or redeploy) to create it.' }, { status: 500 });
  }
}

/** POST /api/v1/admin/forms { title, description?, category, fileUrl, fileName } — adds a form (the file is uploaded first) */
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await req.json();
    const title = String(body.title ?? '').trim();
    const description = String(body.description ?? '').trim();
    const fileUrl = String(body.fileUrl ?? '').trim();
    const fileName = String(body.fileName ?? '').trim();
    const category: FormCategory = (FORM_CATEGORIES as readonly string[]).includes(body.category) ? body.category : 'Other';

    if (!title || title.length > 200) return NextResponse.json({ error: 'Give the form a title (up to 200 characters)' }, { status: 400 });
    if (description.length > 500) return NextResponse.json({ error: 'The description is limited to 500 characters' }, { status: 400 });
    if (!fileUrl || !isStoredFileUrl(fileUrl)) return NextResponse.json({ error: 'Upload the form file first' }, { status: 400 });

    const last = await prisma.siteForm.aggregate({ where: { category }, _max: { sortOrder: true } });
    const form = await prisma.siteForm.create({
      data: { title, description: description || null, category, fileUrl, fileName: fileName.slice(0, 200) || 'form.pdf', sortOrder: (last._max.sortOrder ?? -1) + 1 },
    });
    return NextResponse.json({ success: true, form });
  } catch (error) {
    console.error('[AdminForms] Save failed:', error);
    return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 500 });
  }
}
