import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { db, schema } from '@/db';
import { getProductBySlug } from '@/lib/queries';
import { Card, Check, Field, Flash, PageHeader, SubmitButton, TextArea, TextInput, inputCls } from '@/components/admin/ui';
import { ImageField, MultiImageField } from '@/components/admin/ImageField';
import { deleteProductAction, saveProductAction } from '../actions';

export default async function ProductEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { id } = await params; const sp = await searchParams;
  const isNew = id === 'new';
  const cats = await db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));
  let p: Awaited<ReturnType<typeof getProductBySlug>> = null;
  if (!isNew) {
    if (!Number.isInteger(Number(id))) notFound();
    const [row] = await db.select({ slug: schema.products.slug }).from(schema.products).where(eq(schema.products.id, Number(id))).limit(1);
    if (!row) notFound();
    p = await getProductBySlug(row.slug, true);
  }
  const [mainImg] = p?.id ? await db.select({ id: schema.products.mainImageId }).from(schema.products).where(eq(schema.products.id, p.id)) : [];
  return (
    <>
      <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm text-navy mb-3"><ArrowLeft size={15} /> All products</Link>
      <PageHeader title={isNew ? 'Add product' : `Edit: ${p?.name}`} action={p && p.published ? <Link href={`/products/${p.slug}`} target="_blank" className="inline-flex items-center gap-1 text-sm text-navy underline"><ExternalLink size={14} /> View on site</Link> : undefined} />
      <Flash {...sp} />
      {cats.length === 0 && <Flash error="Create a category first (Categories page) before adding products." />}
      <form action={saveProductAction}>
        {p && <input type="hidden" name="id" value={p.id} />}
        <Card title="Product details">
          <TextInput name="name" label="Product name" defaultValue={p?.name} required />
          <Field label="Category"><select name="categoryId" required defaultValue={p?.categoryId ?? ''} className={inputCls}><option value="" disabled>Choose a category</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <TextArea name="shortDescription" label="Short description" defaultValue={p?.shortDescription} rows={2} maxLength={400} help="Shown on product cards." />
          <TextArea name="description" label="Full description" defaultValue={p?.description} rows={8} help="Shown on the product page. Blank lines start a new paragraph." />
          <TextInput name="slug" label="Web address (optional)" defaultValue={p?.slug} help="Leave empty to create it from the product name." />
        </Card>
        <Card title="Images">
          <ImageField name="mainImageId" label="Main image" value={p?.imageUrl && mainImg?.id ? { id: mainImg.id, url: p.imageUrl } : null} help="Upload from your phone or computer, or pick an existing photo from the library." />
          <div className="mt-5"><MultiImageField name="galleryIds" label="Additional images" value={p?.gallery.map((g) => ({ id: g.id, url: g.url }))} /></div>
        </Card>
        <Card title="Visibility">
          <Check name="published" label="Published" defaultChecked={p?.published ?? true} help="Unpublished products are hidden from the website." />
          <Check name="featured" label="Featured on the home page" defaultChecked={p?.featured} />
        </Card>
        <SubmitButton>{isNew ? 'Create product' : 'Save changes'}</SubmitButton>
      </form>
      {p && (
        <form action={deleteProductAction} className="mt-8 pt-5 border-t"><input type="hidden" name="id" value={p.id} /><SubmitButton variant="danger" confirm="Delete this product permanently?">Delete product</SubmitButton></form>
      )}
    </>
  );
}
