import Link from 'next/link';
import { getAbout, getHome, getMediaMap } from '@/lib/queries';
import { ICON_NAMES } from '@/lib/content';
import { Card, Flash, PageHeader, SubmitButton, TextArea, TextInput } from '@/components/admin/ui';
import { ImageField, MultiImageField } from '@/components/admin/ImageField';
import ListEditor from '@/components/admin/ListEditor';
import { saveAboutAction, saveHomeAction } from './actions';

const iconFields = [{ key: 'icon', label: 'Icon', type: 'icon' as const, options: ICON_NAMES }, { key: 'title', label: 'Title' }, { key: 'text', label: 'Text', type: 'textarea' as const }];

export default async function PagesAdmin({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams; const tab = sp.tab === 'about' ? 'about' : 'home';
  const tabCls = (a: boolean) => `px-5 py-2 rounded-full text-sm font-medium ${a ? 'bg-navy text-white' : 'bg-white border text-gray-700'}`;
  return (
    <>
      <PageHeader title="Page content" subtitle="Edit the text and images on the Home and About pages." />
      <div className="flex gap-2 mb-5"><Link href="/admin/pages?tab=home" className={tabCls(tab === 'home')}>Home page</Link><Link href="/admin/pages?tab=about" className={tabCls(tab === 'about')}>About page</Link></div>
      <Flash saved={sp.saved} error={sp.error} />
      {tab === 'home' ? <HomeForm /> : <AboutForm />}
    </>
  );
}

async function HomeForm() {
  const h = await getHome();
  const m = await getMediaMap([...h.heroImageIds, h.introImageId]);
  const pick = (id: number | null) => (id && m.get(id) ? { id, url: m.get(id)!.url } : null);
  return (
    <form action={saveHomeAction}>
      <Card title="Hero (top banner)">
        <p className="text-xs text-gray-500 mb-4">The hero shows the business name, RC number, tagline and two buttons. The name and RC number come from Business information.</p>
        <TextInput name="heroTagline" label="Tagline" defaultValue={h.heroTagline} maxLength={200} />
        <div className="grid sm:grid-cols-2 gap-x-4">
          <TextInput name="cta1Label" label="Button 1 text" defaultValue={h.heroPrimaryCta.label} />
          <TextInput name="cta1Href" label="Button 1 destination" defaultValue={h.heroPrimaryCta.href} help="A page such as /products, or {whatsapp} to open WhatsApp." />
          <TextInput name="cta2Label" label="Button 2 text" defaultValue={h.heroSecondaryCta.label} />
          <TextInput name="cta2Href" label="Button 2 destination" defaultValue={h.heroSecondaryCta.href} />
        </div>
        <MultiImageField name="heroImageIds" label="Hero background images" value={h.heroImageIds.map(pick).filter(Boolean) as { id: number; url: string }[]} help="Several images fade into each other. Use wide, sharp landscape photos." />
      </Card>
      <Card title="Feature strip (below hero)"><ListEditor name="featureStrip" label="Up to 4 highlights" fields={iconFields} value={h.featureStrip} /></Card>
      <Card title="Company introduction">
        <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="introEyebrow" label="Small label" defaultValue={h.introEyebrow} /><TextInput name="introCtaLabel" label="Button text" defaultValue={h.introCtaLabel} /></div>
        <TextInput name="introTitle" label="Heading" defaultValue={h.introTitle} />
        <TextArea name="introText" label="Introduction text" defaultValue={h.introText} rows={5} />
        <ImageField name="introImageId" label="Introduction image" value={pick(h.introImageId)} />
        <div className="mt-4"><ListEditor name="stats" label="Highlight numbers" fields={[{ key: 'value', label: 'Value' }, { key: 'label', label: 'Label' }]} value={h.stats} help="Use {year} for the year established and {years} for years in business; both update automatically." /></div>
      </Card>
      <Card title="Section headings">
        <p className="text-xs text-gray-500 mb-3">Featured products and services are chosen on the Products and Services pages (tick “Featured”).</p>
        <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="productsEyebrow" label="Products: small label" defaultValue={h.productsEyebrow} /><TextInput name="productsTitle" label="Products: heading" defaultValue={h.productsTitle} /></div>
        <TextArea name="productsIntro" label="Products: intro" defaultValue={h.productsIntro} rows={2} />
        <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="servicesEyebrow" label="Services: small label" defaultValue={h.servicesEyebrow} /><TextInput name="servicesTitle" label="Services: heading" defaultValue={h.servicesTitle} /></div>
        <TextArea name="servicesIntro" label="Services: intro" defaultValue={h.servicesIntro} rows={2} />
      </Card>
      <Card title="Why choose us">
        <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="whyEyebrow" label="Small label" defaultValue={h.whyEyebrow} /><TextInput name="whyTitle" label="Heading" defaultValue={h.whyTitle} /></div>
        <TextArea name="whyIntro" label="Intro" defaultValue={h.whyIntro} rows={2} />
        <ListEditor name="whyItems" label="Strengths" fields={iconFields} value={h.whyItems} addLabel="Add strength" />
      </Card>
      <Card title="How we work">
        <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="processEyebrow" label="Small label" defaultValue={h.processEyebrow} /><TextInput name="processTitle" label="Heading" defaultValue={h.processTitle} /></div>
        <ListEditor name="processSteps" label="Steps" fields={iconFields} value={h.processSteps} addLabel="Add step" />
      </Card>
      <Card title="Call-to-action banner and contact section">
        <TextInput name="ctaTitle" label="Banner heading" defaultValue={h.ctaTitle} />
        <TextArea name="ctaText" label="Banner text" defaultValue={h.ctaText} rows={2} />
        <TextInput name="ctaButtonLabel" label="Banner button text" defaultValue={h.ctaButtonLabel} />
        <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="contactEyebrow" label="Contact: small label" defaultValue={h.contactEyebrow} /><TextInput name="contactTitle" label="Contact: heading" defaultValue={h.contactTitle} /></div>
        <TextArea name="contactIntro" label="Contact: intro" defaultValue={h.contactIntro} rows={2} />
      </Card>
      <SubmitButton />
    </form>
  );
}

async function AboutForm() {
  const a = await getAbout();
  const m = await getMediaMap([a.imageId, a.ownerImageId]);
  const pick = (id: number | null) => (id && m.get(id) ? { id, url: m.get(id)!.url } : null);
  return (
    <form action={saveAboutAction}>
      <Card title="Introduction">
        <TextInput name="introTitle" label="Page heading" defaultValue={a.introTitle} />
        <TextArea name="intro" label="Company introduction" defaultValue={a.intro} rows={4} />
        <ImageField name="imageId" label="Main About image" value={pick(a.imageId)} />
      </Card>
      <Card title="Company story">
        <TextArea name="history" label="Company history" defaultValue={a.history} rows={5} />
        <TextArea name="profile" label="Company profile" defaultValue={a.profile} rows={5} />
        <TextArea name="experience" label="Company experience" defaultValue={a.experience} rows={4} />
      </Card>
      <Card title="Mission, vision and values">
        <TextArea name="mission" label="Mission statement" defaultValue={a.mission} rows={3} />
        <TextArea name="vision" label="Vision statement" defaultValue={a.vision} rows={3} />
        <ListEditor name="coreValues" label="Core values" fields={[{ key: 'title', label: 'Value' }, { key: 'text', label: 'Description', type: 'textarea' }]} value={a.coreValues} addLabel="Add value" />
      </Card>
      <Card title="Owner / managing director profile">
        <div className="grid sm:grid-cols-2 gap-x-4"><TextInput name="ownerName" label="Name" defaultValue={a.ownerName} help="Leave empty to hide this section." /><TextInput name="ownerRole" label="Role" defaultValue={a.ownerRole} /></div>
        <TextArea name="ownerBio" label="Biography / message" defaultValue={a.ownerBio} rows={5} />
        <ImageField name="ownerImageId" label="Photo" value={pick(a.ownerImageId)} />
      </Card>
      <SubmitButton />
    </form>
  );
}
