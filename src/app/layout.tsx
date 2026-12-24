import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { getSiteSettings } from '@/modules/content';
import { jsonLdHtml, SHARE_IMAGE, storeJsonLd } from '@/shared/lib/seo';
import { siteConfig } from '@/shared/lib/site-config';
import { PicturePreloader } from '@/shared/ui/picture-preloader';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
});
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `Custom Tufted Rugs, Wall Art & Gifts | ${siteConfig.name}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    'tufted products',
    'handmade tufted rug',
    'custom tufted frame',
    'pet portrait rug',
    'wedding monogram',
    'tufting Visakhapatnam',
    'tufted rugs Anakapalli',
    'handmade gifts Vizag',
  ],
  // Every page gets this link preview unless it sets its own (product and collection pages do).
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    locale: 'en_IN',
    title: `Custom Tufted Rugs, Wall Art & Gifts | ${siteConfig.name}`,
    description: siteConfig.description,
    images: [SHARE_IMAGE],
  },
  twitter: { card: 'summary_large_image', images: [SHARE_IMAGE.url] },
};

export const viewport: Viewport = { themeColor: '#421d36' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${jakarta.variable}`} data-scroll-behavior="smooth">
      <body className="min-h-screen antialiased">
        {/* Who the shop is, for search engines. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(storeJsonLd(settings))} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:text-brand-contrast"
        >
          Skip to content
        </a>
        {children}
        <PicturePreloader />
      </body>
    </html>
  );
}
