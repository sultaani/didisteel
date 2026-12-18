import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { ArrowDown, ArrowUp, Pencil, Plus } from 'lucide-react';
import { db, schema } from '@/db';
import { Flash, PageHeader } from '@/components/admin/ui';
import { moveServiceAction } from './actions';

export default async function ServicesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const sp = await searchParams; const { services, media } = schema;
  const rows = await db.select({ id: services.id, name: services.name, short: services.shortDescription, published: services.published, featured: services.featured, img: media.url })
    .from(services).leftJoin(media, eq(services.imageId, media.id)).orderBy(services.sortOrder, services.id);
  const mv = (id: number, dir: 'up' | 'down') => (
    <form action={moveServiceAction}><input type="hidden" name="id" value={id} /><input type="hidden" name="dir" value={dir} /><button className="p-1.5 rounded border bg-white" aria-label={`Move ${dir}`}>{dir === 'up' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}</button></form>
  );
  return (
    <>
      <PageHeader title="Services" subtitle="Services appear as a card grid on the website, in this order." action={<Link href="/admin/services/new" className="inline-flex items-center gap-2 bg-brand-red text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-brand-red-dark"><Plus size={16} /> Add service</Link>} />
      <Flash saved={sp.saved} />
      <div className="bg-white rounded-xl border divide-y">
        {rows.length === 0 && <p className="p-6 text-sm text-gray-500">No services yet.</p>}
        {rows.map((s) => (
          <div key={s.id} className="flex items-center gap-3 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="h-14 w-14 rounded-lg overflow-hidden bg-gray-100 shrink-0">{s.img && <img src={s.img} alt="" className="h-full w-full object-cover" />}</div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{s.name}</div>
              <div className="flex gap-1.5 mt-1 text-[11px]">
                {s.featured && <span className="bg-red-50 text-brand-red px-2 py-0.5 rounded-full">Featured</span>}
                <span className={`px-2 py-0.5 rounded-full ${s.published ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{s.published ? 'Published' : 'Unpublished'}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">{mv(s.id, 'up')}{mv(s.id, 'down')}<Link href={`/admin/services/${s.id}`} className="p-2 rounded-lg border bg-white text-navy" aria-label="Edit"><Pencil size={16} /></Link></div>
          </div>
        ))}
      </div>
    </>
  );
}
