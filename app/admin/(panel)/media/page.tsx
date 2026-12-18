import { desc } from 'drizzle-orm';
import { db, schema } from '@/db';
import { PageHeader } from '@/components/admin/ui';
import { isCloudinaryConfigured } from '@/lib/storage';
import MediaLibrary from './MediaLibrary';

export default async function MediaPage() {
  const items = await db.select().from(schema.media).orderBy(desc(schema.media.createdAt), desc(schema.media.id)).limit(60);
  const total = await db.$count(schema.media);
  const cld = isCloudinaryConfigured();
  return (
    <>
      <PageHeader title="Media library" subtitle="All photos and videos live here, stored on Cloudinary. Everything marked “show on gallery” appears on the public Gallery page, starred items also appear on the home page, and any file can be reused for products, services and categories." />
      {!cld && <div className="mb-5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm px-4 py-3">Cloudinary is not configured, so uploads are saved to this server&apos;s local disk (development only). Add the Cloudinary settings to the environment before going live.</div>}
      <MediaLibrary initial={JSON.parse(JSON.stringify(items))} total={total} cloudinary={cld} />
    </>
  );
}
