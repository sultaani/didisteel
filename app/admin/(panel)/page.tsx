import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { Folder, Images, Mail, Package, Wrench, Building2, FileText, Settings } from 'lucide-react';
import { db, schema } from '@/db';
import { PageHeader, Card } from '@/components/admin/ui';
import { formatDate, truncate } from '@/lib/utils';

export default async function Dashboard() {
  const { products, categories, services, contactMessages } = schema;
  const [pub, cats, svc, msgs, unread, recent] = await Promise.all([
    db.$count(products, eq(products.published, true)), db.$count(categories), db.$count(services), db.$count(contactMessages),
    db.$count(contactMessages, eq(contactMessages.isRead, false)),
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(5),
  ]);
  const stats = [
    { label: 'Published products', value: pub, icon: Package, href: '/admin/products' },
    { label: 'Product categories', value: cats, icon: Folder, href: '/admin/categories' },
    { label: 'Services', value: svc, icon: Wrench, href: '/admin/services' },
    { label: 'Contact messages', value: msgs, icon: Mail, href: '/admin/messages' },
    { label: 'Unread messages', value: unread, icon: Mail, href: '/admin/messages?filter=unread', hot: unread > 0 },
  ];
  const links = [
    { href: '/admin/products/new', label: 'Add a product', icon: Package }, { href: '/admin/media', label: 'Upload images', icon: Images },
    { href: '/admin/business', label: 'Business info', icon: Building2 }, { href: '/admin/pages', label: 'Edit page content', icon: FileText },
    { href: '/admin/services', label: 'Manage services', icon: Wrench }, { href: '/admin/settings', label: 'Website settings', icon: Settings },
  ];
  return (
    <>
      <PageHeader title="Dashboard" subtitle="A quick look at your website." />
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`rounded-xl border p-4 bg-white hover:shadow-md transition ${s.hot ? 'border-brand-red ring-1 ring-brand-red/30' : 'border-gray-200'}`}>
            <s.icon size={20} className={s.hot ? 'text-brand-red' : 'text-navy'} />
            <div className="text-3xl font-bold text-navy mt-2">{s.value}</div>
            <div className="text-xs text-gray-600">{s.label}</div>
          </Link>
        ))}
      </div>
      <Card title="Quick links">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {links.map((l) => <Link key={l.href} href={l.href} className="flex items-center gap-3 rounded-lg border p-3 text-sm font-medium text-navy hover:bg-navy hover:text-white transition"><l.icon size={18} />{l.label}</Link>)}
        </div>
      </Card>
      <Card title="Latest messages">
        {recent.length === 0 ? <p className="text-sm text-gray-500">No messages yet.</p> : (
          <ul className="divide-y">
            {recent.map((m) => (
              <li key={m.id}><Link href={`/admin/messages/${m.id}`} className="flex items-start gap-3 py-3 hover:bg-gray-50 -mx-2 px-2 rounded">
                <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${m.isRead ? 'bg-gray-300' : 'bg-brand-red'}`} />
                <span className="min-w-0 flex-1"><span className={`block text-sm ${m.isRead ? '' : 'font-semibold'}`}>{m.name} · {m.subject}</span><span className="block text-xs text-gray-500 truncate">{truncate(m.message, 90)}</span></span>
                <span className="text-xs text-gray-400 shrink-0">{formatDate(m.createdAt)}</span>
              </Link></li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
