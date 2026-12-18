import Link from 'next/link';
import { eq, sql } from 'drizzle-orm';
import { db, schema } from '@/db';
import { Card, Flash, PageHeader, SubmitButton, TextInput } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/ImageField';
import { deleteCategoryAction, saveCategoryAction } from './actions';

export default async function CategoriesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams; const { categories, media, products } = schema;
  const rows = await db.select({ id: categories.id, name: categories.name, description: categories.description, imageId: categories.imageId, imageUrl: media.url, sortOrder: categories.sortOrder,
    count: sql<number>`(select count(*)::int from ${products} p where p.category_id = ${categories.id})` })
    .from(categories).leftJoin(media, eq(categories.imageId, media.id)).orderBy(categories.sortOrder, categories.name);
  return (
    <>
      <PageHeader title="Categories" subtitle="Group your products. Categories that contain products cannot be deleted." />
      <Flash {...sp} />
      <Card title="Add a category">
        <form action={saveCategoryAction}>
          <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="name" label="Name" required /><TextInput name="description" label="Description (optional)" /></div>
          <ImageField name="imageId" label="Category image (optional)" />
          <div className="mt-4"><SubmitButton>Add category</SubmitButton></div>
        </form>
      </Card>
      <div className="space-y-3">
        {rows.map((c) => (
          <details key={c.id} className="bg-white rounded-xl border group">
            <summary className="flex items-center gap-3 p-3 cursor-pointer list-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="h-12 w-12 rounded-lg overflow-hidden bg-gray-100 shrink-0">{c.imageUrl && <img src={c.imageUrl} alt="" className="h-full w-full object-cover" />}</div>
              <div className="flex-1 min-w-0"><div className="font-medium text-sm">{c.name}</div><div className="text-xs text-gray-500">{c.count} product(s)</div></div>
              <Link href={`/admin/products?category=${c.id}`} className="text-xs text-navy underline" onClick={undefined}>View products</Link>
              <span className="text-xs text-gray-400 group-open:hidden">Edit</span>
            </summary>
            <div className="p-4 border-t">
              <form action={saveCategoryAction}>
                <input type="hidden" name="id" value={c.id} /><input type="hidden" name="sortOrder" value={c.sortOrder} />
                <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="name" label="Name" defaultValue={c.name} required /><TextInput name="description" label="Description" defaultValue={c.description} /></div>
                <ImageField name="imageId" label="Category image" value={c.imageId && c.imageUrl ? { id: c.imageId, url: c.imageUrl } : null} />
                <div className="mt-4 flex gap-2"><SubmitButton>Save</SubmitButton></div>
              </form>
              <form action={deleteCategoryAction} className="mt-3"><input type="hidden" name="id" value={c.id} /><SubmitButton variant="danger" confirm="Delete this category?">Delete category</SubmitButton></form>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
