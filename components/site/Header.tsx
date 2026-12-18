'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, Phone, X, MessageCircle } from 'lucide-react';

const LINKS = [{ href: '/', label: 'Home' }, { href: '/about', label: 'About' }, { href: '/products', label: 'Products' }, { href: '/services', label: 'Services' }, { href: '/gallery', label: 'Gallery' }, { href: '/contact', label: 'Contact' }];

export default function Header({ logoUrl, main, sub, phone, tel, wa }: { logoUrl: string; main: string; sub: string; phone: string; tel: string; wa: string }) {
  const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 20); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  const active = (h: string) => (h === '/' ? path === '/' : path.startsWith(h));
  return (
    <header className={`sticky top-0 z-50 bg-cream/95 backdrop-blur border-b transition-shadow ${scrolled ? 'shadow-md border-transparent' : 'border-navy/10'}`}>
      <div className="container-x flex items-center justify-between h-[72px]">
        <Link href="/" className="flex items-center gap-3 min-w-0" aria-label="Home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoUrl} alt="" className="h-9 sm:h-11 w-auto shrink-0" />
          <span className="leading-none">
            <span className="block font-display text-xl sm:text-2xl font-bold text-navy tracking-wide uppercase whitespace-nowrap">{main}</span>
            {sub && <span className="block text-[8.5px] sm:text-[11px] font-semibold tracking-[0.1em] sm:tracking-[0.16em] text-brand-red uppercase mt-1 whitespace-nowrap">{sub}</span>}
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`relative px-4 py-2 text-sm font-semibold uppercase tracking-wide transition-colors ${active(l.href) ? 'text-brand-red' : 'text-navy hover:text-brand-red'} after:absolute after:left-4 after:right-4 after:-bottom-0.5 after:h-0.5 after:bg-brand-red after:origin-left after:transition-transform ${active(l.href) ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'}`}>{l.label}</Link>
          ))}
        </nav>
        <div className="hidden lg:flex items-center gap-3">
          <a href={tel} className="hidden xl:flex items-center gap-2 text-sm font-semibold text-navy"><Phone size={16} className="text-brand-red" />{phone}</a>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-red !py-2.5 !px-4"><MessageCircle size={16} /> WhatsApp</a>
        </div>
        <button className="lg:hidden p-2 text-navy" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">{open ? <X size={26} /> : <Menu size={26} />}</button>
      </div>
      <div className={`lg:hidden overflow-hidden transition-[max-height] duration-500 bg-cream ${open ? 'max-h-[480px] border-t' : 'max-h-0'}`}>
        <nav className="container-x py-3 flex flex-col" aria-label="Mobile">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className={`py-3 border-b border-navy/10 text-sm font-semibold uppercase tracking-wide ${active(l.href) ? 'text-brand-red' : 'text-navy'}`}>{l.label}</Link>)}
          <div className="grid grid-cols-2 gap-3 py-4">
            <a href={tel} className="btn btn-outline-navy"><Phone size={16} /> Call</a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-red"><MessageCircle size={16} /> WhatsApp</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
