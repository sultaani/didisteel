import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Facebook, Instagram, Linkedin, XIcon, Youtube } from './Social';
import { telLink } from '@/lib/utils';

type Loc = { id: number; label: string; address: string; city: string; state: string };
export default function Footer({ logoUrl, main, sub, rc, description, phones, email, locs, socials, copyright }: {
  logoUrl: string; main: string; sub: string; rc: string; description: string; phones: string[]; email: string; locs: Loc[];
  socials: { facebook: string; instagram: string; twitter: string; tiktok: string; youtube: string; linkedin: string }; copyright: string;
}) {
  const soc = [
    { href: socials.facebook, Icon: Facebook, label: 'Facebook' }, { href: socials.instagram, Icon: Instagram, label: 'Instagram' }, { href: socials.twitter, Icon: XIcon, label: 'X' },
    { href: socials.youtube, Icon: Youtube, label: 'YouTube' }, { href: socials.linkedin, Icon: Linkedin, label: 'LinkedIn' },
  ].filter((s) => s.href);
  return (
    <footer className="bg-navy-900 text-white/80 relative">
      <div className="h-1.5 bg-gradient-to-r from-brand-red via-brand-red to-navy-600" />
      <div className="container-x py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="bg-cream rounded-md p-1.5 shrink-0"><img src={logoUrl} alt="" className="h-10 w-auto" /></span>
            <div className="leading-none"><div className="font-display text-2xl text-white uppercase tracking-wide">{main}</div>{sub && <div className="text-[10px] tracking-[0.18em] uppercase text-brand-red mt-1 font-semibold">{sub}</div>}</div>
          </div>
          <p className="mt-4 text-sm leading-relaxed">{description}</p>
          {rc && <p className="mt-3 text-xs tracking-widest text-white/60">RC. NO {rc}</p>}
          {soc.length > 0 && <div className="flex gap-2 mt-5">{soc.map(({ href, Icon, label }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="h-9 w-9 grid place-items-center rounded-full bg-white/10 hover:bg-brand-red transition"><Icon size={16} /></a>)}</div>}
        </div>
        <div>
          <h3 className="font-display text-lg text-white uppercase tracking-wide mb-4">Quick links</h3>
          <ul className="space-y-2 text-sm">{[['/', 'Home'], ['/about', 'About us'], ['/products', 'Products'], ['/services', 'Services'], ['/gallery', 'Gallery'], ['/contact', 'Contact']].map(([h, l]) => <li key={h}><Link href={h} className="hover:text-white hover:translate-x-1 inline-block transition">{l}</Link></li>)}</ul>
        </div>
        <div>
          <h3 className="font-display text-lg text-white uppercase tracking-wide mb-4">Our locations</h3>
          <ul className="space-y-3 text-sm">{locs.map((l) => <li key={l.id} className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-brand-red" /><span><strong className="text-white">{l.label}:</strong> {l.address}{l.city ? `, ${l.city}` : ''}{l.state ? `, ${l.state}` : ''}</span></li>)}</ul>
        </div>
        <div>
          <h3 className="font-display text-lg text-white uppercase tracking-wide mb-4">Contact</h3>
          <ul className="space-y-3 text-sm">
            {phones.map((p) => <li key={p}><a href={telLink(p)} className="flex gap-2 hover:text-white"><Phone size={16} className="mt-0.5 text-brand-red" />{p}</a></li>)}
            {email && <li><a href={`mailto:${email}`} className="flex gap-2 hover:text-white break-all"><Mail size={16} className="mt-0.5 shrink-0 text-brand-red" />{email}</a></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10"><div className="container-x py-5 text-xs text-white/55 flex flex-wrap justify-between gap-2"><span>{copyright}</span><Link href="/admin" className="hover:text-white/80">Admin</Link></div></div>
    </footer>
  );
}
