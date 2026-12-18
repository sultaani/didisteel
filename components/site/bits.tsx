import Link from 'next/link';
import { ArrowRight, ChevronRight, MessageCircle } from 'lucide-react';
import Reveal from './Reveal';
import { optimize } from '@/lib/img';

export function SafeImg({ src, alt, className = '', w = 900 }: { src?: string | null; alt?: string; className?: string; w?: number }) {
  if (!src) return <div className={`bg-gradient-to-br from-navy-800 to-navy-600 ${className}`} aria-hidden />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={optimize(src, w)} alt={alt || ''} loading="lazy" decoding="async" className={className} />;
}

export function SectionHeading({ eyebrow, title, intro, light = false, center = false }: { eyebrow?: string; title: string; intro?: string; light?: boolean; center?: boolean }) {
  return (
    <Reveal className={`mb-10 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className={`mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase leading-tight ${light ? 'text-white' : 'text-navy'}`}>{title}</h2>
      <div className={`mt-4 h-1 w-16 bg-brand-red ${center ? 'mx-auto' : ''}`} />
      {intro && <p className={`mt-4 text-base sm:text-lg ${light ? 'text-white/75' : 'text-ink/70'}`}>{intro}</p>}
    </Reveal>
  );
}

export function PageBanner({ title, crumb, image, subtitle }: { title: string; crumb: string; image?: string; subtitle?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-900 text-white">
      {image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 kenburns" />}
      <div className="absolute inset-0 bg-gradient-to-r from-navy-900 via-navy-900/85 to-navy-900/50" />
      <div className="absolute bottom-0 left-0 h-1.5 w-40 bg-brand-red" />
      <div className="container-x relative py-16 sm:py-20">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs uppercase tracking-widest text-white/70 animate-fade-up">
          <Link href="/" className="hover:text-white">Home</Link><ChevronRight size={14} /><span className="text-white">{crumb}</span>
        </nav>
        <h1 className="mt-3 font-display text-4xl sm:text-6xl font-bold uppercase tracking-wide animate-fade-up [animation-delay:120ms]">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-white/80 animate-fade-up [animation-delay:240ms]">{subtitle}</p>}
      </div>
    </section>
  );
}

export function WaButton({ href, label = 'Enquire on WhatsApp', className = '' }: { href: string; label?: string; className?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={`btn bg-[#25D366] text-white hover:bg-[#1EBE5A] hover:-translate-y-0.5 hover:shadow-lg ${className}`}><MessageCircle size={18} /> {label}</a>;
}

export type CardProduct = { id: number; name: string; slug: string; shortDescription: string; categoryName: string; imageUrl: string | null; imageAlt: string | null };
export function ProductCard({ p, wa, delay = 0 }: { p: CardProduct; wa: string; delay?: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <article className="group h-full flex flex-col bg-white rounded-lg overflow-hidden border border-navy/10 hover:border-brand-red/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-500">
        <Link href={`/products/${p.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-navy-100" aria-label={p.name}>
          <SafeImg src={p.imageUrl} alt={p.imageAlt || p.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 max-w-[calc(100%-1rem)] truncate bg-navy text-white text-[9px] sm:text-[11px] uppercase tracking-wider px-2 sm:px-2.5 py-1 rounded-sm">{p.categoryName}</span>
        </Link>
        <div className="p-3 sm:p-5 flex flex-col flex-1">
          <h3 className="font-display text-base sm:text-xl font-semibold text-navy uppercase leading-snug"><Link href={`/products/${p.slug}`} className="hover:text-brand-red transition-colors">{p.name}</Link></h3>
          <p className="mt-2 text-xs sm:text-sm text-ink/70 line-clamp-2 flex-1">{p.shortDescription}</p>
          <div className="mt-4 flex items-center justify-between gap-2">
            <Link href={`/products/${p.slug}`} className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-navy hover:text-brand-red group/l">Details <ArrowRight size={15} className="transition-transform group-hover/l:translate-x-1" /></Link>
            <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`Enquire about ${p.name} on WhatsApp`} className="h-9 w-9 grid place-items-center rounded-full bg-[#25D366] text-white hover:scale-110 transition-transform"><MessageCircle size={18} /></a>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Pagination({ page, pages, basePath, params = {} }: { page: number; pages: number; basePath: string; params?: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => { const q = new URLSearchParams(); for (const [k, v] of Object.entries(params)) if (v) q.set(k, v); if (p > 1) q.set('page', String(p)); const s = q.toString(); return s ? `${basePath}?${s}` : basePath; };
  const nums: (number | '…')[] = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');
  const cls = (on: boolean) => `min-w-10 h-10 px-3 grid place-items-center rounded-md text-sm font-semibold border transition ${on ? 'bg-navy text-white border-navy' : 'bg-white text-navy border-navy/20 hover:border-brand-red hover:text-brand-red'}`;
  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link href={href(page - 1)} className={cls(false)} rel="prev">Prev</Link>}
      {nums.map((n, i) => n === '…' ? <span key={`e${i}`} className="px-1 text-navy/50">…</span> : <Link key={n} href={href(n)} aria-current={n === page ? 'page' : undefined} className={cls(n === page)}>{n}</Link>)}
      {page < pages && <Link href={href(page + 1)} className={cls(false)} rel="next">Next</Link>}
    </nav>
  );
}
