import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { ArrowLeft, Mail, Phone } from 'lucide-react';
import { db, schema } from '@/db';
import { Card, PageHeader, SubmitButton } from '@/components/admin/ui';
import { formatDate, telLink, waLink } from '@/lib/utils';
import { deleteMessageAction, setReadAction } from '../actions';

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id); if (!Number.isInteger(id)) notFound();
  const [m] = await db.select().from(schema.contactMessages).where(eq(schema.contactMessages.id, id)).limit(1);
  if (!m) notFound();
  if (!m.isRead) await db.update(schema.contactMessages).set({ isRead: true }).where(eq(schema.contactMessages.id, id));
  return (
    <>
      <Link href="/admin/messages" className="inline-flex items-center gap-1 text-sm text-navy mb-3"><ArrowLeft size={15} /> Back to messages</Link>
      <PageHeader title={m.subject} subtitle={`From ${m.name} · ${formatDate(m.createdAt)}`} />
      <Card>
        <dl className="grid sm:grid-cols-2 gap-3 text-sm mb-5">
          <div><dt className="text-gray-500">Name</dt><dd className="font-medium">{m.name}</dd></div>
          <div><dt className="text-gray-500">Phone</dt><dd><a className="inline-flex items-center gap-1 text-navy underline" href={telLink(m.phone)}><Phone size={14} />{m.phone}</a></dd></div>
          <div><dt className="text-gray-500">Email</dt><dd>{m.email ? <a className="inline-flex items-center gap-1 text-navy underline" href={`mailto:${m.email}`}><Mail size={14} />{m.email}</a> : <span className="text-gray-400">Not provided</span>}</dd></div>
          <div><dt className="text-gray-500">Received</dt><dd>{formatDate(m.createdAt)}</dd></div>
        </dl>
        <div className="rounded-lg bg-gray-50 border p-4 whitespace-pre-wrap text-sm leading-relaxed">{m.message}</div>
        <div className="flex flex-wrap gap-2 mt-5">
          <a href={waLink(m.phone, `Hello ${m.name}, thank you for contacting us regarding "${m.subject}".`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold bg-green-600 text-white hover:bg-green-700">Reply on WhatsApp</a>
          <form action={setReadAction}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="read" value="0" /><input type="hidden" name="back" value="/admin/messages" /><SubmitButton variant="ghost">Mark as unread</SubmitButton></form>
          <form action={deleteMessageAction}><input type="hidden" name="id" value={m.id} /><SubmitButton variant="danger" confirm="Delete this message permanently?">Delete</SubmitButton></form>
        </div>
      </Card>
    </>
  );
}
