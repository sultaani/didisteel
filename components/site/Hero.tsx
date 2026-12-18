'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

type Cta = { label: string; href: string; external?: boolean };
const SPARKS = Array.from({ length: 22 }, (_, i) => ({ left: `${(i * 4.7 + 3) % 100}%`, delay: `${(i * 0.83) % 7}s`, t: `${5 + (i * 0.7) % 5}s`, dx: `${((i % 5) - 2) * 30}px`, s: 2 + (i % 3) }));

export default function Hero({ images, nameMain, nameSub, rc, tagline, primary, secondary }: {
  images: { url: string; alt: string }[]; nameMain: string; nameSub: string; rc: string; tagline: string; primary: Cta; secondary: Cta;
}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % images.length), 6500);
    return () => clearInterval(t);
  }, [images.length]);
  const btn = (c: Cta, cls: string) => c.external
    ? <a href={c.href} target="_blank" rel="noopener noreferrer" className={`btn ${cls}`}>{c.label}</a>
    : <Link href={c.href} className={`btn ${cls}`}>{c.label}</Link>;
  return (
    <section className="relative isolate overflow-hidden bg-navy-900 min-h-[100svh] md:min-h-[92vh] flex items-center" aria-label="Introduction">
      {images.map((im, k) => (
        <div key={im.url} className={`absolute inset-0 transition-opacity duration-[1600ms] ${k === i ? 'opacity-100' : 'opacity-0'}`} aria-hidden={k !== i}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={im.url} alt={k === i ? im.alt : ''} className={`h-full w-full object-cover ${k === i ? 'kenburns' : ''}`} fetchPriority={k === 0 ? 'high' : 'auto'} loading={k === 0 ? 'eager' : 'lazy'} />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-navy-900/90 via-navy-900/55 to-navy-900/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-transparent to-navy-900/30" />
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
        {SPARKS.map((s, k) => <span key={k} className="spark" style={{ left: s.left, ['--delay' as string]: s.delay, ['--t' as string]: s.t, ['--dx' as string]: s.dx, width: s.s, height: s.s }} />)}
      </div>
      <div className="absolute bottom-0 left-0 h-2 w-1/3 bg-brand-red" aria-hidden />
      <div className="absolute -bottom-px right-0 w-1/2 h-24 bg-cream [clip-path:polygon(100%_0,100%_100%,0_100%)] hidden md:block" aria-hidden />

      <div className="container-x relative z-10 pt-20 pb-36 md:pb-40">
        <div className="max-w-3xl">
          {rc && <p className="inline-flex items-center gap-2 border border-white/30 bg-white/10 backdrop-blur-sm text-white text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase px-4 py-1.5 rounded-sm animate-fade-up">RC. No {rc}</p>}
          <h1 className="mt-6 font-display uppercase text-white leading-[0.95] animate-fade-up [animation-delay:150ms]">
            <span className="block text-5xl sm:text-7xl lg:text-8xl font-bold tracking-wide">{nameMain}</span>
            {nameSub && <span className="block mt-3 text-xl sm:text-3xl lg:text-4xl font-semibold tracking-[0.12em] text-brand-red [text-shadow:0_1px_0_rgba(0,0,0,.25)]">{nameSub}</span>}
          </h1>
          <p className="mt-6 max-w-xl text-lg sm:text-xl text-white/90 leading-relaxed animate-fade-up [animation-delay:300ms]">{tagline}</p>
          <div className="mt-9 flex flex-wrap gap-3 animate-fade-up [animation-delay:450ms]">
            {btn(primary, 'btn-red')}{btn(secondary, 'btn-outline-light')}
          </div>
        </div>
      </div>
      {images.length > 1 && (
        <div className="absolute z-10 bottom-28 md:bottom-32 left-1/2 -translate-x-1/2 flex gap-2" role="tablist" aria-label="Hero slides">
          {images.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Show slide ${k + 1}`} className={`h-1.5 rounded-full transition-all duration-500 ${k === i ? 'w-10 bg-brand-red' : 'w-4 bg-white/50 hover:bg-white'}`} />)}
        </div>
      )}
      <a href="#feature-strip" className="absolute z-10 bottom-8 left-6 hidden md:flex items-center gap-2 text-white/70 text-xs uppercase tracking-[0.25em]" aria-label="Scroll down">
        <ChevronDown size={18} style={{ animation: 'scroll-cue 1.8s ease-in-out infinite' }} /> Scroll
      </a>
    </section>
  );
}
