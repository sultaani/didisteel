'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BarChart3, Building2, FileText, Folder, Images, LayoutGrid, LogOut, Mail, Menu, Package, Settings, Wrench, X, ExternalLink, KeyRound } from 'lucide-react';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: BarChart3, exact: true },
  { href: '/admin/business', label: 'Business info', icon: Building2 },
  { href: '/admin/pages', label: 'Page content', icon: FileText },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: Folder },
  { href: '/admin/services', label: 'Services', icon: Wrench },
  { href: '/admin/media', label: 'Media library', icon: Images },
  { href: '/admin/messages', label: 'Messages', icon: Mail, badge: true },
  { href: '/admin/settings', label: 'Website settings', icon: Settings },
  { href: '/admin/account', label: 'Account', icon: KeyRound },
];

export default function Shell({ children, unread, email, logout, name, logoUrl }: { children: React.ReactNode; unread: number; email: string; logout: () => Promise<void>; name: string; logoUrl: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const nav = (
    <nav className="flex-1 overflow-y-auto py-3">
      {NAV.map((n) => {
        const active = n.exact ? path === n.href : path.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={`flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm transition ${active ? 'bg-white/15 text-white font-semibold' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
            <n.icon size={18} /> <span className="flex-1">{n.label}</span>
            {n.badge && unread > 0 && <span className="bg-brand-red text-white text-xs rounded-full px-2 py-0.5">{unread}</span>}
          </Link>
        );
      })}
    </nav>
  );
  const side = (
    <div className="flex flex-col h-full bg-navy text-white">
      <div className="flex items-center gap-3 p-4 border-b border-white/10">
        <span className="bg-cream rounded-lg p-1"><img src={logoUrl} alt="" className="h-8 w-auto" /></span>{/* eslint-disable-line @next/next/no-img-element */}
        <div className="leading-tight min-w-0"><div className="font-display tracking-wide text-lg">DI DI STEEL</div><div className="text-[11px] text-white/60 truncate">Admin CMS</div></div>
      </div>
      {nav}
      <div className="p-3 border-t border-white/10 text-xs">
        <Link href="/" target="_blank" className="flex items-center gap-2 text-white/75 hover:text-white mb-2"><ExternalLink size={14} /> View website</Link>
        <div className="text-white/50 truncate mb-2">{email}</div>
        <form action={logout}><button className="flex items-center gap-2 text-white/80 hover:text-white"><LogOut size={14} /> Sign out</button></form>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-[#F1F0EB] lg:flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{side}</aside>
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between bg-navy text-white px-4 py-3">
        <span className="font-display tracking-wide">{name.split(' ').slice(0, 3).join(' ').toUpperCase()}</span>
        <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
      </div>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[85%] h-full">{side}</div>
          <button className="flex-1 bg-black/50" onClick={() => setOpen(false)} aria-label="Close menu"><X className="text-white m-4 ml-auto" /></button>
        </div>
      )}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-5xl w-full"><LayoutGrid className="hidden" />{children}</main>
    </div>
  );
}
