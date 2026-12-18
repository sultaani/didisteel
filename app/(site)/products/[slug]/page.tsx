import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Phone } from 'lucide-react';
import { ProductCard, WaButton } from '@/components/site/bits';
import ProductGallery from '@/components/site/ProductGallery';
import { getBusiness, getProductBySlug, getProducts, getWebsite } from '@/lib/queries';
import { paragraphs, waUrl } from '@/lib/site-helpers';
import { optimize } from '@/lib/img';
import { telLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: 'Product not found' };
  return { title: p.name, description: p.shortDescription || p.description.slice(0, 155), openGraph: { title: p.name, description: p.shortDescription, images: p.imageUrl ? [optimize(p.imageUrl, 1200)] : undefined } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const [b, w, related] = await Promise.all([getBusiness(), getWebsite(), getProducts({ category: p.categorySlug, limit: 5 })]);
  const wa = waUrl(b.whatsappNumber || b.primaryPhone, w.whatsappDefaultMessage, p.name);
  const images = [...(p.imageUrl ? [{ id: 0, url: p.imageUrl, alt: p.imageAlt || p.name }] : []), ...p.gallery.filter((g) => g.url !== p.imageUrl)];
  const rel = related.items.filter((r) => r.id !== p.id).slice(0, 4);
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.shortDescription, image: images.map((i) => optimize(i.url, 1200)), category: p.categoryName };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="bg-navy-900 text-white"><div className="container-x py-4 text-xs uppercase tracking-widest text-white/70 flex flex-wrap items-center gap-2"><Link href="/products" className="inline-flex items-center gap-1 hover:text-white"><ArrowLeft size={14} /> Products</Link><span>/</span><Link href={`/products?category=${p.categorySlug}`} className="hover:text-white">{p.categoryName}</Link><span>/</span><span className="text-white">{p.name}</span></div></div>
      <section className="py-10 sm:py-16">
        <div className="container-x grid lg:grid-cols-2 gap-10 lg:gap-14">
          <ProductGallery images={images} name={p.name} />
          <div>
            <Link href={`/products?category=${p.categorySlug}`} className="eyebrow">{p.categoryName}</Link>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-bold uppercase text-navy leading-tight">{p.name}</h1>
            <div className="mt-4 h-1 w-16 bg-brand-red" />
            {p.shortDescription && <p className="mt-5 text-lg text-ink/80">{p.shortDescription}</p>}
            <div className="mt-6 space-y-4 text-ink/75 leading-relaxed">{paragraphs(p.description).map((t, i) => <p key={i}>{t}</p>)}</div>
            <div className="mt-8 flex flex-wrap gap-3">
              <WaButton href={wa} label="Enquire on WhatsApp" />
              <a href={telLink(b.primaryPhone)} className="btn btn-outline-navy"><Phone size={16} /> Call us</a>
            </div>
            <p className="mt-4 text-xs text-ink/55">This is not an online shop. Contact us to discuss size, design, finish and price.</p>
          </div>
        </div>
      </section>
      {rel.length > 0 && (
        <section className="py-14 bg-white/60 border-t border-navy/10"><div className="container-x"><h2 className="font-display text-3xl uppercase text-navy mb-8">Related products</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">{rel.map((r, i) => <ProductCard key={r.id} p={r} delay={i * 80} wa={waUrl(b.whatsappNumber || b.primaryPhone, w.whatsappDefaultMessage, r.name)} />)}</div></div></section>
      )}
    </>
  );
}
