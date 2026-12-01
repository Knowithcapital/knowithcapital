import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isStoredFileUrl, readFile, safeFileName } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};

/**
 * GET /api/v1/forms/:id/file — downloads a form shown on the Forms page.
 * Served through the website so it works whichever storage holds the file (Cloudinary, for one,
 * blocks direct public links to PDFs by default). Hidden forms return 404.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const form = await prisma.siteForm.findUnique({ where: { id } });
    if (!form || !form.isActive || !isStoredFileUrl(form.fileUrl)) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }
    const bytes = await readFile(form.fileUrl);
    const name = safeFileName(form.fileName || form.title) || 'form.pdf';
    const ext = name.split('.').pop()?.toLowerCase() ?? 'pdf';
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        'Content-Type': TYPES[ext] ?? 'application/pdf',
        'Content-Disposition': `attachment; filename="${name}"`,
        'Cache-Control': 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('[FormFile] Failed:', (error as Error).message);
    return NextResponse.json({ error: 'Form not found' }, { status: 404 });
  }
}
