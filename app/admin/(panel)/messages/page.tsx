import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/db';
import { PageHeader, Flash, SubmitButton } from '@/components/admin/ui';
import { formatDate, truncate } from '@/lib/utils';
import { deleteMessageAction, setReadAction } from './actions';

export default async function Messages({ searchParams }: { searchParams: Promise<{ filter?: string; saved?: string }> }) {
  const sp = await searchParams;
  const unreadOnly = sp.filter === 'unread';
  const rows = await db.select().from(schema.contactMessages).where(unreadOnly ? eq(schema.contactMessages.isRead, false) : undefined).orderBy(desc(schema.contactMessages.createdAt));
  const tab = (active: boolean) => `px-4 py-1.5 rounded-full text-sm ${active ? 'bg-navy text-white' : 'bg-white border text-gray-700'}`;
  return (
    <>
      <PageHeader title="Messages" subtitle="Enquiries sent through the website contact form." />
      <Flash saved={sp.saved} />
      <div className="flex gap-2 mb-4"><Link href="/admin/messages" className={tab(!unreadOnly)}>All</Link><Link href="/admin/messages?filter=unread" className={tab(unreadOnly)}>Unread</Link></div>
      <div className="bg-white rounded-xl border divide-y">
        {rows.length === 0 && <p className="p-6 text-sm text-gray-500">No messages to show.</p>}
        {rows.map((m) => (
          <div key={m.id} className="flex items-start gap-3 p-4">
            <span className={`mt-2 h-2.5 w-2.5 rounded-full shrink-0 ${m.isRead ? 'bg-gray-300' : 'bg-brand-red'}`} />
            <Link href={`/admin/messages/${m.id}`} className="min-w-0 flex-1">
              <div className={`text-sm ${m.isRead ? '' : 'font-semibold'}`}>{m.name} <span className="text-gray-400 font-normal">· {m.phone}</span></div>
              <div className={`text-sm ${m.isRead ? 'text-gray-700' : 'font-medium'}`}>{m.subject}</div>
              <div className="text-xs text-gray-500">{truncate(m.message, 110)}</div>
              <div className="text-xs text-gray-400 mt-1">{formatDate(m.createdAt)}</div>
            </Link>
            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <form action={setReadAction}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="read" value={m.isRead ? '0' : '1'} /><input type="hidden" name="back" value={unreadOnly ? '/admin/messages?filter=unread' : '/admin/messages'} /><SubmitButton variant="ghost">{m.isRead ? 'Mark unread' : 'Mark read'}</SubmitButton></form>
              <form action={deleteMessageAction}><input type="hidden" name="id" value={m.id} /><SubmitButton variant="danger" confirm="Delete this message permanently?">Delete</SubmitButton></form>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
