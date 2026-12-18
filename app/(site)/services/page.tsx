import type { Metadata } from 'next';
import { PageBanner } from '@/components/site/bits';
import ServicesGrid from '@/components/site/ServicesGrid';
import { WaButton } from '@/components/site/bits';
import { getBusiness, getHome, getServices } from '@/lib/queries';
import { waUrl } from '@/lib/site-helpers';

export const metadata: Metadata = { title: 'Services', description: 'Door, gate, railing, window protector, wrought iron and stainless steel fabrication, plus supply and installation of pipes and accessories.' };

export default async function ServicesPage() {
  const [b, h, svcs] = await Promise.all([getBusiness(), getHome(), getServices()]);
  const num = b.whatsappNumber || b.primaryPhone;
  const items = svcs.map((s) => ({ ...s, wa: waUrl(num, `Hello, I would like to enquire about your ${s.name} service. Please provide more information.`) }));
  return (
    <>
      <PageBanner title="Our services" crumb="Services" image="/hero/hero-workshop.jpg" subtitle={h.servicesIntro} />
      <section className="py-12 sm:py-20"><div className="container-x">
        {items.length ? <ServicesGrid items={items} /> : <p className="text-center text-ink/70">Services will appear here soon.</p>}
        <div className="mt-14 text-center"><p className="text-ink/70 mb-4">Not sure which service you need? Tell us about your project.</p><WaButton href={waUrl(num, 'Hello, I would like to discuss a project with you.')} label="Chat with us on WhatsApp" /></div>
      </div></section>
    </>
  );
}
