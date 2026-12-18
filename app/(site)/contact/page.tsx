import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Facebook, Instagram, XIcon, Youtube } from '@/components/site/Social';
import { PageBanner, WaButton } from '@/components/site/bits';
import ContactForm from '@/components/site/ContactForm';
import Reveal from '@/components/site/Reveal';
import { getBusiness, getHome, getLocations, getWebsite } from '@/lib/queries';
import { mapEmbedSrc, mapLink, waUrl } from '@/lib/site-helpers';
import { telLink } from '@/lib/utils';

export const metadata: Metadata = { title: 'Contact Us', description: 'Contact Di Di Steel Welding & Fabrication in Lokoja, Kogi State. Call, WhatsApp, email or visit our showroom.' };

export default async function ContactPage() {
  const [b, w, h, locs] = await Promise.all([getBusiness(), getWebsite(), getHome(), getLocations()]);
  const phones = [b.primaryPhone, ...b.additionalPhones].filter(Boolean);
  const wa = waUrl(b.whatsappNumber || b.primaryPhone, w.whatsappDefaultMessage);
  const soc = [{ href: b.facebook, I: Facebook, l: 'Facebook' }, { href: b.instagram, I: Instagram, l: 'Instagram' }, { href: b.twitter, I: XIcon, l: 'X' }, { href: b.youtube, I: Youtube, l: 'YouTube' }].filter((s) => s.href);
  return (
    <>
      <PageBanner title="Contact us" crumb="Contact" image="/hero/hero-welder.jpg" subtitle={h.contactIntro} />
      <section className="py-12 sm:py-20"><div className="container-x grid lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-5">
          <Reveal className="rounded-lg bg-navy text-white p-6">
            <h2 className="font-display text-2xl uppercase">Talk to us</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {phones.map((p) => <li key={p}><a href={telLink(p)} className="flex items-center gap-3 hover:text-brand-red"><Phone size={18} className="text-brand-red" />{p}</a></li>)}
              {b.email && <li><a href={`mailto:${b.email}`} className="flex items-center gap-3 hover:text-brand-red break-all"><Mail size={18} className="text-brand-red shrink-0" />{b.email}</a></li>}
            </ul>
            <WaButton href={wa} label="Chat on WhatsApp" className="mt-5 w-full" />
            {soc.length > 0 && <div className="flex gap-2 mt-5">{soc.map(({ href, I, l }) => <a key={l} href={href} target="_blank" rel="noopener noreferrer" aria-label={l} className="h-10 w-10 rounded-full bg-white/10 hover:bg-brand-red grid place-items-center transition"><I size={18} /></a>)}</div>}
          </Reveal>
          {locs.map((l, i) => (
            <Reveal key={l.id} delay={i * 80} className="rounded-lg bg-white border border-navy/10 p-5 border-l-4 border-l-brand-red">
              <div className="flex items-start gap-3"><MapPin className="text-brand-red mt-1 shrink-0" size={20} />
                <div><h3 className="font-display text-xl uppercase text-navy">{l.label}</h3>{l.note && <p className="text-xs text-brand-red font-semibold uppercase tracking-wide">{l.note}</p>}
                  <p className="mt-1 text-sm text-ink/75">{l.address}{l.city ? `, ${l.city}` : ''}{l.state ? `, ${l.state}` : ''}{l.country ? `, ${l.country}` : ''}</p>
                  <a href={mapLink(l)} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-sm font-semibold text-navy underline hover:text-brand-red">Open in Google Maps</a></div></div>
            </Reveal>
          ))}
        </div>
        <div className="lg:col-span-3">
          <Reveal><h2 className="font-display text-3xl uppercase text-navy mb-1">Send us a message</h2><p className="text-ink/70 mb-5 text-sm flex items-center gap-2"><Clock size={15} /> We reply as quickly as we can.</p><ContactForm /></Reveal>
          {locs[0] && <Reveal className="mt-8"><iframe title={`Map: ${locs[0].label}`} src={mapEmbedSrc(locs[0])} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="w-full h-80 rounded-lg border border-navy/10" /></Reveal>}
        </div>
      </div></section>
    </>
  );
}
