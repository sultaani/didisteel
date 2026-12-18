import Link from 'next/link';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import Hero from '@/components/site/Hero';
import Icon from '@/components/site/Icon';
import Reveal from '@/components/site/Reveal';
import ServicesGrid from '@/components/site/ServicesGrid';
import GalleryGrid from '@/components/site/GalleryGrid';
import ContactForm from '@/components/site/ContactForm';
import { ProductCard, SafeImg, SectionHeading } from '@/components/site/bits';
import { getAbout, getBusiness, getFeaturedGallery, getHome, getLocations, getMediaMap, getProducts, getServices, getWebsite, tokens } from '@/lib/queries';
import { brandParts, isExternal, mapEmbedSrc, mapLink, resolveHref, waUrl } from '@/lib/site-helpers';
import { optimize } from '@/lib/img';
import { telLink } from '@/lib/utils';

export default async function HomePage() {
  const [b, w, h, about, locs, prods, svcs, gallery] = await Promise.all([
    getBusiness(), getWebsite(), getHome(), getAbout(), getLocations(), getProducts({ featuredOnly: true, limit: 8 }), getServices({ featuredOnly: true }), getFeaturedGallery(11),
  ]);
  const mm = await getMediaMap([...h.heroImageIds, h.introImageId]);
  const heroImgs = h.heroImageIds.map((id) => mm.get(id)).filter(Boolean).map((m) => ({ url: optimize(m!.url, 1920), alt: m!.alt }));
  const hero = heroImgs.length ? heroImgs : [{ url: '/hero/hero-sparks.jpg', alt: 'Welding sparks' }, { url: '/hero/hero-workshop.jpg', alt: 'Welder at work' }];
  const { main, sub } = brandParts(b.businessName);
  const wa = waUrl(b.whatsappNumber || b.primaryPhone, w.whatsappDefaultMessage);
  const cta = (c: { label: string; href: string }) => { const href = resolveHref(c.href, wa); return { label: c.label, href, external: isExternal(href) }; };
  const introImg = h.introImageId ? mm.get(h.introImageId) : null;
  const stats = h.stats.map((s) => ({ ...s, value: tokens(s.value, b) }));
  const phones = [b.primaryPhone, ...b.additionalPhones].filter(Boolean);
  const svcItems = svcs.map((s) => ({ ...s, wa: waUrl(b.whatsappNumber || b.primaryPhone, `Hello, I would like to enquire about your ${s.name} service. Please provide more information.`) }));
  const galleryItems = gallery.map((g) => ({ id: g.id, url: g.url, kind: g.kind, alt: g.alt }));

  return (
    <>
      <Hero images={hero} nameMain={main} nameSub={sub} rc={b.rcNumber} tagline={h.heroTagline} primary={cta(h.heroPrimaryCta)} secondary={cta(h.heroSecondaryCta)} />

      {/* Feature strip */}
      <section id="feature-strip" className="relative z-10 -mt-20 md:-mt-24 pb-6">
        <div className="container-x">
          <ul className="grid grid-cols-2 lg:grid-cols-4 bg-white shadow-2xl shadow-navy/20 rounded-lg overflow-hidden border-b-4 border-brand-red">
            {h.featureStrip.map((f, i) => (
              <Reveal as="li" key={i} delay={i * 80} className="group p-4 sm:p-7 border-r border-b lg:border-b-0 border-navy/10 last:border-r-0 hover:bg-navy transition-colors duration-500">
                <span className="h-11 w-11 sm:h-14 sm:w-14 rounded-full bg-brand-red/10 text-brand-red grid place-items-center group-hover:bg-brand-red group-hover:text-white transition-colors"><Icon name={f.icon} size={26} /></span>
                <h3 className="mt-3 font-display text-sm sm:text-lg font-semibold uppercase text-navy group-hover:text-white transition-colors">{f.title}</h3>
                <p className="mt-1 text-xs sm:text-sm text-ink/60 group-hover:text-white/75 transition-colors hidden sm:block">{f.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-16 sm:py-24">
        <div className="container-x grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal className="relative">
            <div className="absolute -top-4 -left-4 h-2/3 w-2/3 border-4 border-brand-red/30 rounded-lg" aria-hidden />
            <SafeImg src={introImg?.url ?? '/hero/hero-workshop.jpg'} alt={introImg?.alt || 'Our workshop'} w={1100} className="relative rounded-lg shadow-2xl w-full aspect-[4/3] object-cover" />
            <div className="absolute -bottom-6 right-4 sm:-right-6 bg-navy text-white rounded-lg shadow-xl px-6 py-5 text-center border-b-4 border-brand-red">
              <div className="font-display text-4xl sm:text-5xl font-bold">{stats[0]?.value}</div><div className="text-[11px] uppercase tracking-[0.15em] text-white/75 mt-1">{stats[0]?.label}</div>
            </div>
          </Reveal>
          <div>
            <SectionHeading eyebrow={h.introEyebrow} title={h.introTitle} />
            <Reveal delay={100}><p className="text-ink/75 leading-relaxed text-base sm:text-lg whitespace-pre-line">{h.introText}</p></Reveal>
            <Reveal delay={200}>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {stats.slice(1).map((s, i) => <div key={i} className="border-l-4 border-brand-red pl-4"><div className="font-display text-3xl sm:text-4xl font-bold text-navy">{s.value}</div><div className="text-xs uppercase tracking-wider text-ink/60">{s.label}</div></div>)}
              </div>
              <Link href="/about" className="btn btn-navy mt-8">{h.introCtaLabel} <ArrowRight size={16} /></Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="pb-16 sm:pb-24">
        <div className="container-x grid md:grid-cols-2 gap-5">
          <Reveal className="rounded-lg bg-white border border-navy/10 p-7 sm:p-9 border-t-4 border-t-navy"><span className="eyebrow !bg-navy">Our vision</span><p className="mt-4 text-ink/80 leading-relaxed">{about.vision}</p></Reveal>
          <Reveal delay={120} className="rounded-lg bg-navy text-white p-7 sm:p-9 border-t-4 border-t-brand-red"><span className="eyebrow">Our mission</span><p className="mt-4 text-white/85 leading-relaxed">{about.mission}</p></Reveal>
        </div>
      </section>

      {/* Featured products */}
      {prods.items.length > 0 && (
        <section className="py-16 sm:py-24 bg-white/60 border-y border-navy/10">
          <div className="container-x">
            <SectionHeading eyebrow={h.productsEyebrow} title={h.productsTitle} intro={h.productsIntro} />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {prods.items.map((p, i) => <ProductCard key={p.id} p={p} delay={(i % 4) * 90} wa={waUrl(b.whatsappNumber || b.primaryPhone, w.whatsappDefaultMessage, p.name)} />)}
            </div>
            <Reveal className="mt-10 text-center"><Link href="/products" className="btn btn-outline-navy">View all products <ArrowRight size={16} /></Link></Reveal>
          </div>
        </section>
      )}

      {/* Services */}
      {svcItems.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <SectionHeading eyebrow={h.servicesEyebrow} title={h.servicesTitle} intro={h.servicesIntro} />
            <ServicesGrid items={svcItems} />
            <Reveal className="mt-10 text-center"><Link href="/services" className="btn btn-navy">All services <ArrowRight size={16} /></Link></Reveal>
          </div>
        </section>
      )}

      {/* Why choose us */}
      <section className="relative py-16 sm:py-24 bg-navy-900 text-white overflow-hidden">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-red/20 blur-3xl" aria-hidden />
        <div className="absolute -left-24 -bottom-24 h-96 w-96 rounded-full bg-navy-600/50 blur-3xl" aria-hidden />
        <div className="container-x relative">
          <SectionHeading eyebrow={h.whyEyebrow} title={h.whyTitle} intro={h.whyIntro} light />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {h.whyItems.map((it, i) => (
              <Reveal as="li" key={i} delay={i * 100} className="group rounded-lg border border-white/10 bg-white/5 backdrop-blur p-6 hover:bg-white/10 hover:border-brand-red/60 transition-all duration-500">
                <span className="h-12 w-12 rounded-md bg-brand-red grid place-items-center group-hover:rotate-6 transition-transform"><Icon name={it.icon} size={24} /></span>
                <h3 className="mt-4 font-display text-xl uppercase font-semibold">{it.title}</h3>
                <p className="mt-2 text-sm text-white/70 leading-relaxed">{it.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured gallery */}
      {galleryItems.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <SectionHeading eyebrow="Our work" title="From our gallery" intro="A look at recent jobs and our workshop. Tap any photo to enlarge it." />
              <Reveal className="mb-10"><Link href="/gallery" className="btn btn-outline-navy">View full gallery <ArrowRight size={16} /></Link></Reveal>
            </div>
            <GalleryGrid items={galleryItems} />
          </div>
        </section>
      )}

      {/* Process */}
      <section className="py-16 sm:py-24 bg-white/60 border-y border-navy/10">
        <div className="container-x">
          <SectionHeading eyebrow={h.processEyebrow} title={h.processTitle} center />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {h.processSteps.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 110} className="relative bg-white rounded-lg p-6 pt-10 border border-navy/10 hover:shadow-xl hover:-translate-y-1 transition-all duration-500">
                <span className="absolute -top-5 left-6 h-11 w-11 rounded-md bg-brand-red text-white font-display text-xl font-bold grid place-items-center shadow-lg">{i + 1}</span>
                <Icon name={s.icon} size={28} className="text-navy" />
                <h3 className="mt-3 font-display text-xl uppercase font-semibold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm text-ink/70">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative bg-brand-red text-white py-14 sm:py-16 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[repeating-linear-gradient(45deg,#fff_0_2px,transparent_2px_16px)]" aria-hidden />
        <div className="container-x relative text-center">
          <Reveal><h2 className="font-display text-3xl sm:text-5xl font-bold uppercase max-w-3xl mx-auto leading-tight">{h.ctaTitle}</h2><p className="mt-3 text-white/90 max-w-xl mx-auto">{h.ctaText}</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-7 bg-white text-navy hover:bg-navy hover:text-white">{h.ctaButtonLabel}</a></Reveal>
        </div>
      </section>

      {/* Contact */}
      <section className="py-16 sm:py-24 bg-navy-900 text-white relative overflow-hidden">
        <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-brand-red/15 blur-3xl" aria-hidden />
        <div className="container-x relative grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <SectionHeading eyebrow={h.contactEyebrow} title={h.contactTitle} intro={h.contactIntro} light />
            <Reveal>
              <ul className="space-y-4 text-sm">
                {phones.map((p) => <li key={p}><a href={telLink(p)} className="flex items-center gap-3 hover:text-brand-red transition"><span className="h-10 w-10 rounded-full bg-brand-red grid place-items-center"><Phone size={18} /></span>{p}</a></li>)}
                {b.email && <li><a href={`mailto:${b.email}`} className="flex items-center gap-3 hover:text-brand-red transition break-all"><span className="h-10 w-10 rounded-full bg-brand-red grid place-items-center shrink-0"><Mail size={18} /></span>{b.email}</a></li>}
                {locs.map((l) => <li key={l.id}><a href={mapLink(l)} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-brand-red transition"><span className="h-10 w-10 rounded-full bg-brand-red grid place-items-center shrink-0"><MapPin size={18} /></span><span><strong className="block text-white">{l.label}</strong><span className="text-white/75">{l.address}{l.city ? `, ${l.city}` : ''}</span></span></a></li>)}
              </ul>
            </Reveal>
          </div>
          <Reveal className="lg:col-span-3"><ContactForm dark /></Reveal>
        </div>
        {locs[0] && <div className="container-x relative mt-10"><Reveal><iframe title="Map showing our head office" src={mapEmbedSrc(locs[0])} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="w-full h-72 rounded-lg border-0 grayscale hover:grayscale-0 transition" /></Reveal></div>}
      </section>
    </>
  );
}
