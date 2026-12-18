import type { Metadata } from 'next';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import FloatingWhatsApp from '@/components/site/FloatingWhatsApp';
import { getBusiness, getLocations, getWebsite, tokens } from '@/lib/queries';
import { brandParts, waUrl } from '@/lib/site-helpers';
import { telLink } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [w, b] = await Promise.all([getWebsite(), getBusiness()]);
  const short = brandParts(b.businessName).main;
  return {
    title: { default: w.siteTitle, template: `%s | ${short}` },
    description: w.siteDescription,
    icons: { icon: w.faviconUrl, apple: w.faviconUrl },
    openGraph: { type: 'website', siteName: b.businessName, title: w.siteTitle, description: w.siteDescription, images: [{ url: w.ogImageUrl }], locale: 'en_NG' },
    twitter: { card: 'summary_large_image', title: w.siteTitle, description: w.siteDescription, images: [w.ogImageUrl] },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [b, w, locs] = await Promise.all([getBusiness(), getWebsite(), getLocations()]);
  const { main, sub } = brandParts(b.businessName);
  const wa = waUrl(b.whatsappNumber || b.primaryPhone, w.whatsappDefaultMessage);
  const phones = [b.primaryPhone, ...b.additionalPhones].filter(Boolean);
  const ld = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', name: b.businessName, email: b.email, telephone: b.primaryPhone,
    foundingDate: b.yearEstablished ? String(b.yearEstablished) : undefined, image: w.ogImageUrl,
    address: locs[0] ? { '@type': 'PostalAddress', streetAddress: locs[0].address, addressLocality: locs[0].city, addressRegion: locs[0].state, addressCountry: 'NG' } : undefined,
  };
  return (
    <>
      <noscript><style>{'.reveal{opacity:1!important;transform:none!important}'}</style></noscript>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] bg-white text-navy px-3 py-2 rounded">Skip to content</a>
      <div className="hidden md:block bg-navy-900 text-white/80 text-xs">
        <div className="container-x flex items-center justify-between h-9">
          <span>{locs[0] ? `${locs[0].label}: ${locs[0].address}${locs[0].city ? `, ${locs[0].city}` : ''}` : ''}</span>
          <span className="flex items-center gap-5">{b.email && <a href={`mailto:${b.email}`} className="hover:text-white">{b.email}</a>}<a href={telLink(b.primaryPhone)} className="hover:text-white font-semibold">{b.primaryPhone}</a></span>
        </div>
      </div>
      <Header logoUrl={b.logoUrl} main={main} sub={sub} phone={b.primaryPhone} tel={telLink(b.primaryPhone)} wa={wa} />
      <main id="main">{children}</main>
      <Footer logoUrl={b.logoUrl} main={main} sub={sub} rc={b.rcNumber} description={b.shortDescription} phones={phones} email={b.email} locs={locs}
        socials={{ facebook: b.facebook, instagram: b.instagram, twitter: b.twitter, tiktok: b.tiktok, youtube: b.youtube, linkedin: b.linkedin }} copyright={tokens(w.footerCopyright, b)} />
      <FloatingWhatsApp href={wa} />
    </>
  );
}
