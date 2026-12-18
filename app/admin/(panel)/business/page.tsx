import { asc } from 'drizzle-orm';
import { db, schema } from '@/db';
import { getBusiness } from '@/lib/queries';
import { Card, Flash, PageHeader, SubmitButton, TextArea, TextInput } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/ImageField';
import ListEditor from '@/components/admin/ListEditor';
import { saveBusinessAction } from './actions';

export default async function BusinessPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const b = await getBusiness();
  const locs = await db.select().from(schema.locations).orderBy(asc(schema.locations.sortOrder), asc(schema.locations.id));
  return (
    <>
      <PageHeader title="Business information" subtitle="Change these once and they update everywhere on the website: header, footer, contact page and WhatsApp buttons." />
      <Flash {...sp} />
      <form action={saveBusinessAction}>
        <Card title="Company identity">
          <ImageField name="logoId" label="Company logo" value={b.logoId ? { id: b.logoId, url: b.logoUrl } : null} help="Use a transparent PNG for the best look on dark and light backgrounds." />
          <div className="mt-4 grid sm:grid-cols-2 gap-x-4">
            <TextInput name="businessName" label="Business name" defaultValue={b.businessName} required />
            <TextInput name="rcNumber" label="RC registration number" defaultValue={b.rcNumber} />
            <TextInput name="yearEstablished" label="Year established" defaultValue={b.yearEstablished} type="number" />
          </div>
          <TextArea name="shortDescription" label="Short company description" defaultValue={b.shortDescription} rows={2} maxLength={400} />
          <TextArea name="fullDescription" label="Full company description" defaultValue={b.fullDescription} rows={5} />
        </Card>
        <Card title="Contact information">
          <div className="grid sm:grid-cols-2 gap-x-4">
            <TextInput name="primaryPhone" label="Primary phone number" defaultValue={b.primaryPhone} required />
            <TextInput name="whatsappNumber" label="WhatsApp number" defaultValue={b.whatsappNumber} help="Product enquiry buttons open this number." />
            <TextInput name="email" label="Business email" defaultValue={b.email} type="email" />
          </div>
          <TextArea name="additionalPhones" label="Additional phone numbers" defaultValue={b.additionalPhones.join('\n')} rows={3} help="One number per line." />
        </Card>
        <Card title="Business locations">
          <ListEditor name="locations" label="Addresses (head office, showroom, branches)" addLabel="Add location"
            fields={[{ key: 'label', label: 'Label (e.g. Showroom)' }, { key: 'note', label: 'Note (optional)' }, { key: 'address', label: 'Street / address', type: 'textarea' }, { key: 'city', label: 'City' }, { key: 'state', label: 'State' }, { key: 'country', label: 'Country' }, { key: 'mapsLink', label: 'Google Maps link (optional)' }]}
            value={locs.map((l) => ({ label: l.label, note: l.note, address: l.address, city: l.city, state: l.state, country: l.country, mapsLink: l.mapsLink }))}
            help="The first location is used as the main address in the header and footer. Without a Google Maps link, a map is generated from the address." />
        </Card>
        <Card title="Online presence">
          <div className="grid sm:grid-cols-2 gap-x-4">
            <TextInput name="facebook" label="Facebook link" defaultValue={b.facebook} placeholder="https://facebook.com/..." />
            <TextInput name="instagram" label="Instagram link" defaultValue={b.instagram} placeholder="https://instagram.com/..." />
            <TextInput name="twitter" label="X (Twitter) link" defaultValue={b.twitter} />
            <TextInput name="tiktok" label="TikTok link" defaultValue={b.tiktok} />
            <TextInput name="youtube" label="YouTube link" defaultValue={b.youtube} />
            <TextInput name="linkedin" label="LinkedIn link" defaultValue={b.linkedin} />
          </div>
          <p className="text-xs text-gray-500">Only links you fill in are shown on the website.</p>
        </Card>
        <SubmitButton />
      </form>
    </>
  );
}
