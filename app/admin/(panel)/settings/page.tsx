import { getWebsite } from '@/lib/queries';
import { Card, Flash, PageHeader, SubmitButton, TextArea, TextInput } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/ImageField';
import { saveSettingsAction } from './actions';

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams; const w = await getWebsite();
  return (
    <>
      <PageHeader title="Website settings" subtitle="Browser title, search-engine description, favicon, sharing image and footer text." />
      <Flash {...sp} />
      <form action={saveSettingsAction}>
        <Card title="Search engines and sharing">
          <TextInput name="siteTitle" label="Website title" defaultValue={w.siteTitle} required maxLength={70} help="Shown in the browser tab and Google results (about 60 characters)." />
          <TextArea name="siteDescription" label="Website description" defaultValue={w.siteDescription} rows={3} maxLength={300} help="Shown under your title in Google results (about 155 characters)." />
          <div className="grid sm:grid-cols-2 gap-6">
            <ImageField name="faviconId" label="Browser favicon" value={w.faviconId ? { id: w.faviconId, url: w.faviconUrl } : null} help="Small square icon, ideally 256×256 PNG." />
            <ImageField name="ogImageId" label="Default social sharing image" value={w.ogImageId ? { id: w.ogImageId, url: w.ogImageUrl } : null} help="Shown when the site is shared on WhatsApp or Facebook (1200×630 works best)." />
          </div>
        </Card>
        <Card title="WhatsApp and footer">
          <TextArea name="whatsappDefaultMessage" label="WhatsApp default message" defaultValue={w.whatsappDefaultMessage} rows={3} required help="Use {product} where the product name should go. For general buttons, “{product}” is replaced with “products and services”." />
          <TextInput name="footerCopyright" label="Footer copyright text" defaultValue={w.footerCopyright} required help="Use {year} to insert the current year automatically." />
        </Card>
        <SubmitButton />
      </form>
    </>
  );
}
