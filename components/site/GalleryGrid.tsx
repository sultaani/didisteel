'use client';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X, ZoomIn } from 'lucide-react';
import { optimize, optimizedVideo, videoPoster } from '@/lib/img';

export type GItem = { id: number; url: string; kind: string; alt: string };

/** Bento-style grid: every 9th tile is large, every 5th is wide. */
const span = (i: number) => (i % 9 === 0 ? 'col-span-2 row-span-2' : i % 9 === 4 ? 'col-span-2' : '');

export default function GalleryGrid({ items, bento = true }: { items: GItem[]; bento?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    document.addEventListener('keydown', k); const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, close, step]);
  const cur = open === null ? null : items[open];
  return (
    <>
      <ul className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3 auto-rows-[150px] sm:auto-rows-[180px] lg:auto-rows-[200px] grid-flow-dense">
        {items.map((m, i) => {
          const isVideo = m.kind === 'video'; const poster = isVideo ? videoPoster(m.url, 700) : undefined;
          return (
            <li key={m.id} className={`${bento ? span(i) : ''} group relative overflow-hidden rounded-lg bg-navy-800`}>
              <button type="button" onClick={() => setOpen(i)} className="absolute inset-0 w-full h-full text-left" aria-label={`Open ${isVideo ? 'video' : 'photo'}: ${m.alt || 'gallery item'}`}>
                {isVideo && !poster
                  ? <video src={m.url} muted preload="metadata" className="h-full w-full object-cover" />
                  : /* eslint-disable-next-line @next/next/no-img-element */ <img src={poster || optimize(m.url, bento && span(i).includes('row-span-2') ? 1000 : 600)} alt={m.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />}
                <span className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-navy-900/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between text-white translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="text-xs font-medium line-clamp-2 pr-2">{m.alt}</span><ZoomIn size={18} className="shrink-0" />
                </span>
                <span className="absolute top-0 left-0 h-1 w-0 bg-brand-red group-hover:w-full transition-all duration-500" />
                {isVideo && <span className="absolute inset-0 grid place-items-center"><span className="h-12 w-12 rounded-full bg-brand-red/90 text-white grid place-items-center shadow-lg group-hover:scale-110 transition-transform"><Play size={20} fill="currentColor" /></span></span>}
              </button>
            </li>
          );
        })}
      </ul>
      {cur && (
        <div className="fixed inset-0 z-[100] bg-navy-900/95 backdrop-blur-sm flex items-center justify-center p-3 sm:p-8" role="dialog" aria-modal="true" aria-label="Gallery viewer" onClick={close}>
          <button onClick={close} className="absolute top-4 right-4 h-11 w-11 grid place-items-center rounded-full bg-white/10 text-white hover:bg-brand-red transition" aria-label="Close"><X size={22} /></button>
          {items.length > 1 && <>
            <button onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-2 sm:left-6 h-11 w-11 grid place-items-center rounded-full bg-white/10 text-white hover:bg-brand-red transition" aria-label="Previous"><ChevronLeft size={24} /></button>
            <button onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-2 sm:right-6 h-11 w-11 grid place-items-center rounded-full bg-white/10 text-white hover:bg-brand-red transition" aria-label="Next"><ChevronRight size={24} /></button>
          </>}
          <figure className="max-h-full max-w-5xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            {cur.kind === 'video'
              ? <video key={cur.id} src={optimizedVideo(cur.url)} controls autoPlay playsInline className="max-h-[78vh] w-auto max-w-full rounded-lg bg-black" />
              : /* eslint-disable-next-line @next/next/no-img-element */ <img key={cur.id} src={optimize(cur.url, 1800)} alt={cur.alt} className="max-h-[78vh] w-auto max-w-full object-contain rounded-lg animate-fade-up" />}
            <figcaption className="mt-3 text-center text-sm text-white/80">{cur.alt}<span className="ml-3 text-white/50">{(open ?? 0) + 1} / {items.length}</span></figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
