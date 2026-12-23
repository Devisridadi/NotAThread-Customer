import type { Metadata } from 'next';
import type { SiteSettings } from '@nat/contracts/content/landing';
import type { Collection, FileRef, Product } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { siteConfig } from './site-config';

/** The picture a shared link shows when a page has no photo of its own (1200 × 630). */
export const SHARE_IMAGE = { url: '/images/brand/share-v2.jpg', width: 1200, height: 630, alt: 'Not a Thread' };

/** Where the shop works from. */
const BASES = ['Visakhapatnam', 'Anakapalli'];

const absolute = (path: string) => new URL(path, siteConfig.url).toString();

/** The largest copy of a picture that still loads quickly in a link preview. */
const sharePicture = (image: FileRef) => ({
  url: image.mediumUrl ?? image.url,
  ...(image.width && image.height && !image.mediumUrl ? { width: image.width, height: image.height } : {}),
  alt: image.alt ?? undefined,
});

/** Link preview and search snippet for a page, with its own picture when it has one. */
export function shareMetadata(input: { title: string; description: string; path: string; image?: FileRef | null }): Metadata {
  const images = input.image ? [sharePicture(input.image)] : [SHARE_IMAGE];
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.path },
    openGraph: {
      type: 'website',
      siteName: siteConfig.name,
      locale: 'en_IN',
      url: input.path,
      title: `${input.title} | ${siteConfig.name}`,
      description: input.description,
      images,
    },
    twitter: { card: 'summary_large_image', title: `${input.title} | ${siteConfig.name}`, description: input.description, images: images.map((item) => item.url) },
  };
}

const rupees = (paise: number) => (paise / 100).toFixed(2);

/** A product's search snippet when the shop has not written a description yet. */
export function productDescription(product: Product, collection: Collection | null): string {
  const written = product.description.trim();
  if (written) return written.length > 160 ? `${written.slice(0, 157).trimEnd()}...` : written;
  const prices = product.variants.map((item) => item.pricePaise);
  const from = prices.length > 0 ? ` from ₹${Math.min(...prices) / 100}` : '';
  const kind = collection ? `${collection.name.toLowerCase()} piece` : 'piece';
  return `${product.name}: a handmade tufted ${kind}${from}, made in Visakhapatnam and Anakapalli by ${siteConfig.name}. Order on WhatsApp.`;
}

/** Tells search engines who the shop is and how to reach it. */
export function storeJsonLd(settings: SiteSettings) {
  const sameAs = [settings.instagramUrl, ...settings.socialLinks.map((item) => item.url)].filter((url): url is string => Boolean(url));
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    logo: absolute('/images/brand/logo-v2.png'),
    image: absolute(SHARE_IMAGE.url),
    address: BASES.map((addressLocality) => ({ '@type': 'PostalAddress', addressLocality, addressRegion: 'Andhra Pradesh', addressCountry: 'IN' })),
    areaServed: [...BASES.map((name) => ({ '@type': 'City', name })), 'Worldwide'],
    currenciesAccepted: 'INR',
    ...(settings.phoneE164 ? { telephone: settings.phoneE164 } : {}),
    ...(settings.email ? { email: settings.email } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/** Lets search results show a product's picture, price and whether it can be ordered. */
export function productJsonLd(product: Product, collection: Collection | null) {
  const prices = product.variants.map((item) => item.pricePaise);
  const available = product.fulfilmentType !== 'ready_made' || product.variants.some((item) => item.inStock);
  const url = absolute(routes.products.detail(product.slug));
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: productDescription(product, collection),
    url,
    image: product.images.map((item) => item.url),
    brand: { '@type': 'Brand', name: siteConfig.name },
    ...(collection ? { category: collection.name } : {}),
    ...(product.variants[0]?.sku ? { sku: product.variants[0].sku } : {}),
    ...(product.ratingAverage !== null && product.ratingCount > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.ratingAverage, reviewCount: product.ratingCount } }
      : {}),
    ...(prices.length > 0
      ? {
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'INR',
            lowPrice: rupees(Math.min(...prices)),
            highPrice: rupees(Math.max(...prices)),
            offerCount: prices.length,
            availability: available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            url,
          },
        }
      : {}),
  };
}

/** The path to a page, which search results show instead of its address. */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: absolute(item.path) })),
  };
}

/** Structured data for search engines, written into the page. `<` is escaped so text cannot end the tag. */
export function jsonLdHtml(data: object): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
