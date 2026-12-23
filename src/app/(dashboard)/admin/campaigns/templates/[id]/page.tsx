import { redirect } from 'next/navigation';

/** Templates are viewed and changed on the edit page. */
export default async function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  redirect(`/admin/campaigns/templates/${(await params).id}/edit`);
}
