import Link from 'next/link';
import { and, desc, eq, ilike } from 'drizzle-orm';
import { Plus, Star, Eye, EyeOff, Pencil } from 'lucide-react';
import { db, schema } from '@/db';
import { Flash, PageHeader } from '@/components/admin/ui';
import { quickToggleAction } from './actions';

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; saved?: string }> }) {
  const sp = await searchParams; const { products, categories, media } = schema;
  const conds = [];
  if (sp.q) conds.push(ilike(products.name, `%${sp.q}%`));
  if (sp.category && Number(sp.category)) conds.push(eq(products.categoryId, Number(sp.category)));
  const [rows, cats] = await Promise.all([
    db.select({ id: products.id, name: products.name, featured: products.featured, published: products.published, category: categories.name, img: media.url })
      .from(products).innerJoin(categories, eq(products.categoryId, categories.id)).leftJoin(media, eq(products.mainImageId, media.id)).where(conds.length ? and(...conds) : undefined).orderBy(desc(products.createdAt)),
    db.select().from(categories).orderBy(categories.name),
  ]);
  const back = `/admin/products${sp.category ? `?category=${sp.category}` : ''}`;
  return (
    <>
      <PageHeader title="Products" subtitle={`${rows.length} product(s)`} action={<Link href="/admin/products/new" className="inline-flex items-center gap-2 bg-brand-red text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-brand-red-dark"><Plus size={16} /> Add product</Link>} />
      <Flash saved={sp.saved} />
      <form className="flex flex-wrap gap-2 mb-4">
        <input name="q" defaultValue={sp.q} placeholder="Search products" className="flex-1 min-w-[160px] border rounded-lg px-3 py-2 text-sm bg-white" />
        <select name="category" defaultValue={sp.category || ''} className="border rounded-lg px-3 py-2 text-sm bg-white"><option value="">All categories</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button className="px-4 py-2 rounded-lg bg-navy text-white text-sm">Filter</button>
      </form>
      <div className="bg-white rounded-xl border divide-y">
        {rows.length === 0 && <p className="p-6 text-sm text-gray-500">No products found.</p>}
        {rows.map((p) => (
          <div key={p.id} className="flex items-center gap-3 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="h-16 w-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">{p.img && <img src={p.img} alt="" className="h-full w-full object-cover" />}</div>
            <div className="min-w-0 flex-1">
              <div className="font-medium text-sm truncate">{p.name}</div>
              <div className="text-xs text-gray-500">{p.category}</div>
              <div className="flex gap-1.5 mt-1 text-[11px]">
                {p.featured && <span className="bg-red-50 text-brand-red px-2 py-0.5 rounded-full">Featured</span>}
                <span className={`px-2 py-0.5 rounded-full ${p.published ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{p.published ? 'Published' : 'Unpublished'}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(['featured', 'published'] as const).map((field) => (
                <form key={field} action={quickToggleAction} title={field === 'featured' ? 'Toggle featured' : 'Publish / unpublish'}>
                  <input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value={field} /><input type="hidden" name="value" value={p[field] ? '0' : '1'} /><input type="hidden" name="back" value={back} />
                  <button className={`p-2 rounded-lg border ${p[field] ? 'bg-navy text-white border-navy' : 'bg-white text-gray-500'}`} aria-label={field}>{field === 'featured' ? <Star size={16} /> : p.published ? <Eye size={16} /> : <EyeOff size={16} />}</button>
                </form>
              ))}
              <Link href={`/admin/products/${p.id}`} className="p-2 rounded-lg border bg-white text-navy" aria-label="Edit"><Pencil size={16} /></Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
