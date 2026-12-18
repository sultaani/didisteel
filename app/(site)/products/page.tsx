import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { PageBanner, Pagination, ProductCard } from '@/components/site/bits';
import { getBusiness, getCategories, getProducts, getWebsite } from '@/lib/queries';
import { waUrl } from '@/lib/site-helpers';

export const metadata: Metadata = { title: 'Products', description: 'Browse our catalogue of doors, gates, railings, window protectors, stainless steel and wrought iron products, pipes and accessories.' };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; page?: string }> }) {
  const sp = await searchParams; const page = Number(sp.page) || 1; const q = (sp.q || '').trim().slice(0, 80);
  const [b, w, cats, res] = await Promise.all([getBusiness(), getWebsite(), getCategories(), getProducts({ category: sp.category, q, page, perPage: 12 })]);
  const active = cats.find((c) => c.slug === sp.category);
  const pill = (on: boolean) => `shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition ${on ? 'bg-navy text-white border-navy' : 'bg-white text-navy border-navy/20 hover:border-brand-red hover:text-brand-red'}`;
  const href = (slug?: string) => (slug ? `/products?category=${slug}` : '/products');
  return (
    <>
      <PageBanner title={active ? active.name : 'Our products'} crumb="Products" image="/hero/hero-sparks.jpg" subtitle={active?.description || 'Browse our catalogue and tap the WhatsApp button on any product to enquire.'} />
      <section className="py-12 sm:py-16">
        <div className="container-x">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between mb-8">
            <nav aria-label="Product categories" className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-wrap">
              <Link href="/products" className={pill(!sp.category)}>All</Link>
              {cats.filter((c) => c.count > 0).map((c) => <Link key={c.id} href={href(c.slug)} className={pill(sp.category === c.slug)}>{c.name} <span className="opacity-60">({c.count})</span></Link>)}
            </nav>
            <form action="/products" className="relative w-full lg:w-72">
              {sp.category && <input type="hidden" name="category" value={sp.category} />}
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/50" />
              <input name="q" defaultValue={q} placeholder="Search products" aria-label="Search products" className="w-full rounded-full border border-navy/20 bg-white pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-navy" />
            </form>
          </div>
          {res.items.length === 0 ? (
            <div className="text-center py-20"><p className="text-ink/70">No products found.</p><Link href="/products" className="btn btn-navy mt-5">Clear filters</Link></div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {res.items.map((p, i) => <ProductCard key={p.id} p={p} delay={(i % 4) * 80} wa={waUrl(b.whatsappNumber || b.primaryPhone, w.whatsappDefaultMessage, p.name)} />)}
            </div>
          )}
          <Pagination page={page} pages={res.pages} basePath="/products" params={{ category: sp.category, q: q || undefined }} />
        </div>
      </section>
    </>
  );
}
