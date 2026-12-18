'use client';
import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { optimize } from '@/lib/img';
import Reveal from './Reveal';

export type Svc = { id: number; name: string; shortDescription: string; description: string; imageUrl: string | null; imageAlt: string | null; wa: string };

export default function ServicesGrid({ items }: { items: Svc[] }) {
  const [open, setOpen] = useState<Svc | null>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('keydown', k); const p = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = p; };
  }, [open]);
  return (
    <>
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {items.map((s, i) => (
          <Reveal as="li" key={s.id} delay={(i % 4) * 90} className="h-full">
            <button type="button" onClick={() => setOpen(s)} className="group h-full w-full text-left flex flex-col bg-white rounded-lg overflow-hidden border border-navy/10 hover:border-brand-red/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-500 relative">
              <span className="relative block aspect-[4/3] overflow-hidden bg-navy-100">
                {s.imageUrl
                  ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={optimize(s.imageUrl, 600)} alt={s.imageAlt || s.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  : <span className="block h-full bg-gradient-to-br from-navy-800 to-navy-600" />}
                <span className="absolute inset-x-0 bottom-0 h-1 bg-brand-red origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                <span className="absolute top-2 left-2 h-7 w-7 rounded-sm bg-brand-red text-white text-xs font-bold grid place-items-center font-display">{String(i + 1).padStart(2, '0')}</span>
              </span>
              <span className="p-3 sm:p-5 flex flex-col flex-1">
                <span className="font-display text-base sm:text-xl font-semibold text-navy uppercase leading-snug">{s.name}</span>
                <span className="mt-2 text-xs sm:text-sm text-ink/70 line-clamp-3 flex-1">{s.shortDescription}</span>
                <span className="mt-3 text-xs sm:text-sm font-semibold text-brand-red">Learn more →</span>
              </span>
            </button>
          </Reveal>
        ))}
      </ul>
      {open && (
        <div className="fixed inset-0 z-[100] bg-navy-900/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={open.name} onClick={() => setOpen(null)}>
          <div className="bg-cream w-full sm:max-w-2xl max-h-[92vh] overflow-auto rounded-t-2xl sm:rounded-xl shadow-2xl animate-fade-up" onClick={(e) => e.stopPropagation()}>
            {open.imageUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={optimize(open.imageUrl, 1200)} alt={open.imageAlt || open.name} className="w-full max-h-72 object-cover" />}
            <div className="p-5 sm:p-7">
              <div className="flex items-start justify-between gap-3"><h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-navy">{open.name}</h3><button onClick={() => setOpen(null)} aria-label="Close" className="p-1 text-navy hover:text-brand-red"><X size={24} /></button></div>
              <div className="h-1 w-14 bg-brand-red my-3" />
              <p className="text-ink/80 whitespace-pre-line leading-relaxed">{open.description || open.shortDescription}</p>
              <a href={open.wa} target="_blank" rel="noopener noreferrer" className="btn mt-6 bg-[#25D366] text-white hover:bg-[#1EBE5A]"><MessageCircle size={18} /> Request this service</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
