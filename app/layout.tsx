import './globals.css';
import type { Metadata, Viewport } from 'next';
import { siteUrl } from '@/lib/utils';

export const metadata: Metadata = { metadataBase: new URL(siteUrl()) };
export const viewport: Viewport = { themeColor: '#101F59', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body>{children}</body>
    </html>
  );
}
