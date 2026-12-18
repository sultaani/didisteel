import type { Metadata } from 'next';
import Link from 'next/link';
import { PageBanner, Pagination } from '@/components/site/bits';
import GalleryGrid from '@/components/site/GalleryGrid';
import { getGalleryPage } from '@/lib/queries';

export const metadata: Metadata = { title: 'Gallery', description: 'Photos and videos of our welding and fabrication work, workshop and finished products.' };
export const dynamic = 'force-dynamic';
const PER_PAGE = 25;

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ page?: string; type?: string }> }) {
  const sp = await searchParams;
  const type = sp.type === 'photos' ? 'image' : sp.type === 'videos' ? 'video' : undefined;
  const g = await getGalleryPage(Number(sp.page) || 1, type, PER_PAGE);
  const tab = (on: boolean) => `px-5 py-2 rounded-full text-sm font-semibold border transition ${on ? 'bg-navy text-white border-navy' : 'bg-white text-navy border-navy/20 hover:border-brand-red hover:text-brand-red'}`;
  const from = (g.page - 1) * PER_PAGE + 1; const to = Math.min(g.total, g.page * PER_PAGE);
  return (
    <>
      <PageBanner title="Our gallery" crumb="Gallery" image="/hero/hero-sparks.jpg" subtitle="Photos and videos of our work, our workshop and our finished products." />
      <section className="py-12 sm:py-16"><div className="container-x">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <nav className="flex gap-2" aria-label="Gallery filter">
            <Link href="/gallery" className={tab(!type)}>All</Link><Link href="/gallery?type=photos" className={tab(type === 'image')}>Photos</Link><Link href="/gallery?type=videos" className={tab(type === 'video')}>Videos</Link>
          </nav>
          {g.total > 0 && <p className="text-sm text-ink/60">Showing {from}–{to} of {g.total}</p>}
        </div>
        {g.items.length === 0 ? <p className="text-center py-20 text-ink/70">Our gallery will be updated soon.</p> : <GalleryGrid items={g.items.map((m) => ({ id: m.id, url: m.url, kind: m.kind, alt: m.alt }))} />}
        <Pagination page={g.page} pages={g.pages} basePath="/gallery" params={{ type: sp.type }} />
      </div></section>
    </>
  );
}
