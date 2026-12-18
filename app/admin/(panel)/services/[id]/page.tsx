import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import { db, schema } from '@/db';
import { Card, Check, Flash, PageHeader, SubmitButton, TextArea, TextInput } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/ImageField';
import { deleteServiceAction, saveServiceAction } from '../actions';

export default async function ServiceEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { id } = await params; const sp = await searchParams; const isNew = id === 'new';
  let s: (typeof schema.services.$inferSelect & { imageUrl: string | null }) | null = null;
  if (!isNew) {
    if (!Number.isInteger(Number(id))) notFound();
    const [row] = await db.select({ s: schema.services, imageUrl: schema.media.url }).from(schema.services).leftJoin(schema.media, eq(schema.services.imageId, schema.media.id)).where(eq(schema.services.id, Number(id))).limit(1);
    if (!row) notFound();
    s = { ...row.s, imageUrl: row.imageUrl };
  }
  return (
    <>
      <Link href="/admin/services" className="inline-flex items-center gap-1 text-sm text-navy mb-3"><ArrowLeft size={15} /> All services</Link>
      <PageHeader title={isNew ? 'Add service' : `Edit: ${s?.name}`} />
      <Flash {...sp} />
      <form action={saveServiceAction}>
        {s && <input type="hidden" name="id" value={s.id} />}
        <Card title="Service details">
          <TextInput name="name" label="Service name" defaultValue={s?.name} required />
          <TextArea name="shortDescription" label="Short description" defaultValue={s?.shortDescription} rows={2} maxLength={300} help="Shown on the service card." />
          <TextArea name="description" label="Full description" defaultValue={s?.description} rows={7} />
          <ImageField name="imageId" label="Service image" value={s?.imageId && s.imageUrl ? { id: s.imageId, url: s.imageUrl } : null} />
        </Card>
        <Card title="Visibility">
          <Check name="published" label="Published" defaultChecked={s?.published ?? true} />
          <Check name="featured" label="Featured on the home page" defaultChecked={s?.featured} />
        </Card>
        <SubmitButton>{isNew ? 'Create service' : 'Save changes'}</SubmitButton>
      </form>
      {s && <form action={deleteServiceAction} className="mt-8 pt-5 border-t"><input type="hidden" name="id" value={s.id} /><SubmitButton variant="danger" confirm="Delete this service permanently?">Delete service</SubmitButton></form>}
    </>
  );
}
