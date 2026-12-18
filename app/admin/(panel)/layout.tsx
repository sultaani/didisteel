import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/auth';
import { db, schema } from '@/db';
import { getBusiness } from '@/lib/queries';
import Shell from '@/components/admin/Shell';
import { logoutAction } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin | Di Di Steel', robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  const unread = await db.$count(schema.contactMessages, eq(schema.contactMessages.isRead, false));
  const b = await getBusiness();
  return <Shell unread={unread} email={s.email} logout={logoutAction} name={b.businessName} logoUrl={b.logoUrl}>{children}</Shell>;
}
