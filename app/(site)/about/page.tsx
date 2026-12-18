import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Eye, Target } from 'lucide-react';
import { PageBanner, SafeImg, SectionHeading } from '@/components/site/bits';
import Reveal from '@/components/site/Reveal';
import { getAbout, getBusiness, getMediaMap, tokens, getWebsite } from '@/lib/queries';
import { paragraphs, waUrl } from '@/lib/site-helpers';
import { WaButton } from '@/components/site/bits';

export const metadata: Metadata = { title: 'About Us', description: 'Learn about Di Di Steel Welding & Fabrication Nig. Ltd.: our history, mission, vision and values.' };

export default async function AboutPage() {
  const [a, b, w] = await Promise.all([getAbout(), getBusiness(), getWebsite()]);
  const mm = await getMediaMap([a.imageId, a.ownerImageId]);
  const img = a.imageId ? mm.get(a.imageId) : null; const owner = a.ownerImageId ? mm.get(a.ownerImageId) : null;
  const years = b.yearEstablished ? new Date().getFullYear() - b.yearEstablished : null;
  return (
    <>
      <PageBanner title="About us" crumb="About" image="/hero/hero-welder.jpg" subtitle={b.businessName} />
      <section className="py-16 sm:py-24">
        <div className="container-x grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <SectionHeading eyebrow="Who we are" title={a.introTitle} />
            {paragraphs(a.intro).map((p, i) => <Reveal key={i} delay={i * 80}><p className="mb-4 text-ink/75 leading-relaxed text-lg">{p}</p></Reveal>)}
            <Reveal delay={150}>
              <dl className="mt-8 grid grid-cols-3 gap-3 text-center">
                {b.yearEstablished && <div className="bg-white rounded-lg border border-navy/10 p-4"><dd className="font-display text-3xl font-bold text-navy">{b.yearEstablished}</dd><dt className="text-[11px] uppercase tracking-wider text-ink/60">Established</dt></div>}
                {years !== null && <div className="bg-white rounded-lg border border-navy/10 p-4"><dd className="font-display text-3xl font-bold text-brand-red">{years}+</dd><dt className="text-[11px] uppercase tracking-wider text-ink/60">Years</dt></div>}
                {b.rcNumber && <div className="bg-white rounded-lg border border-navy/10 p-4"><dd className="font-display text-xl sm:text-2xl font-bold text-navy">{b.rcNumber}</dd><dt className="text-[11px] uppercase tracking-wider text-ink/60">RC Number</dt></div>}
              </dl>
            </Reveal>
          </div>
          <Reveal className="relative"><div className="absolute -bottom-4 -right-4 h-2/3 w-2/3 border-4 border-brand-red/30 rounded-lg" aria-hidden /><SafeImg src={img?.url ?? '/hero/hero-welder.jpg'} alt={img?.alt || 'Our team at work'} w={1100} className="relative rounded-lg shadow-2xl w-full aspect-[4/3] object-cover" /></Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white/60 border-y border-navy/10">
        <div className="container-x grid md:grid-cols-3 gap-6">
          {[['Our history', a.history], ['Company profile', a.profile], ['Our experience', a.experience]].map(([t, body], i) => body ? (
            <Reveal key={t} delay={i * 100} className="bg-white rounded-lg border border-navy/10 p-7 border-t-4 border-t-brand-red">
              <h3 className="font-display text-2xl uppercase text-navy">{t}</h3>
              {paragraphs(body).map((p, k) => <p key={k} className="mt-3 text-sm text-ink/75 leading-relaxed">{p}</p>)}
            </Reveal>
          ) : null)}
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-x grid md:grid-cols-2 gap-6">
          <Reveal className="rounded-lg bg-navy text-white p-8 sm:p-10"><Target className="text-brand-red" size={36} /><h3 className="mt-4 font-display text-3xl uppercase">Our mission</h3><p className="mt-3 text-white/85 leading-relaxed">{a.mission}</p></Reveal>
          <Reveal delay={120} className="rounded-lg bg-white border border-navy/10 p-8 sm:p-10 border-b-4 border-b-brand-red"><Eye className="text-brand-red" size={36} /><h3 className="mt-4 font-display text-3xl uppercase text-navy">Our vision</h3><p className="mt-3 text-ink/80 leading-relaxed">{a.vision}</p></Reveal>
        </div>
        {a.coreValues.length > 0 && (
          <div className="container-x mt-16">
            <SectionHeading eyebrow="What guides us" title="Our core values" center />
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {a.coreValues.map((v, i) => <Reveal as="li" key={i} delay={i * 90} className="bg-white rounded-lg border border-navy/10 p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-500"><span className="mx-auto h-12 w-12 rounded-full bg-brand-red/10 text-brand-red grid place-items-center"><Award size={24} /></span><h4 className="mt-3 font-display text-xl uppercase text-navy">{v.title}</h4><p className="mt-2 text-sm text-ink/70">{v.text}</p></Reveal>)}
            </ul>
          </div>
        )}
      </section>

      {a.ownerName && (
        <section className="py-16 sm:py-20 bg-navy-900 text-white">
          <div className="container-x grid md:grid-cols-3 gap-10 items-center">
            {owner && <Reveal><SafeImg src={owner.url} alt={owner.alt || a.ownerName} w={700} className="rounded-lg w-full max-w-xs mx-auto aspect-[4/5] object-cover shadow-2xl" /></Reveal>}
            <Reveal className={owner ? 'md:col-span-2' : 'md:col-span-3'}><span className="eyebrow">Meet the founder</span><h3 className="mt-4 font-display text-4xl uppercase">{a.ownerName}</h3><p className="text-brand-red font-semibold uppercase tracking-wider text-sm">{a.ownerRole}</p>{paragraphs(a.ownerBio).map((p, i) => <p key={i} className="mt-4 text-white/80 leading-relaxed">{p}</p>)}</Reveal>
          </div>
        </section>
      )}

      <section className="py-14 bg-brand-red text-white text-center"><div className="container-x"><h2 className="font-display text-3xl sm:text-4xl uppercase">Ready to start your project?</h2><div className="mt-6 flex flex-wrap gap-3 justify-center"><WaButton href={waUrl(b.whatsappNumber || b.primaryPhone, w.whatsappDefaultMessage)} label="Chat on WhatsApp" /><Link href="/contact" className="btn bg-white text-navy hover:bg-navy hover:text-white">Contact us</Link></div></div></section>
    </>
  );
}
