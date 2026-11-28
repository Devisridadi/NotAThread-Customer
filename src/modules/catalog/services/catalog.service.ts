import type { Collection, FileRef, Product, Uuid } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { photo } from '@/shared/lib/photos';

/*
 * SAMPLE DATA (names and prices are placeholders). Replace the bodies with calls to
 * GET /collections and GET /products once the API exists.
 */

function collection(sortOrder: number, slug: string, name: string, description: string, image: FileRef | null): Collection {
  return { id: `col-${slug}`, slug, name, description, image, sortOrder, isVisible: true };
}

const COLLECTIONS: Collection[] = [
  collection(1, 'wedding', 'Wedding', 'Heirloom vows, couple monograms and floral borders spun in wool.',
    photo('wedding-rug', 1200, 896, 'Arched wedding rug with a floral border and interlinked rings')),
  collection(2, 'pet-portraits', 'Pet Portraits', 'Every whisker, ear tilt and soulful gaze held in yarn.',
    photo('pet-portrait', 896, 1200, 'Tufted portrait of a golden retriever on a plum background')),
  collection(3, 'custom-rugs', 'Custom Rugs', 'Sculpted underfoot pieces tailored to your room.',
    photo('hero-rug', 1376, 768, 'Tufted rug with flowing plum, lavender and cream shapes')),
  collection(4, 'custom-portraits', 'Custom Portraits', 'Continuous-line intimacy and expressive human portraits.',
    photo('custom-portrait', 896, 1200, 'Tufted line portrait of a couple hung on a wall')),
  collection(5, 'gift-hampers', 'Gift Hampers', 'Curated boxes for birthdays, weddings and milestones.',
    null), // no hamper photograph yet
];

function product(
  slug: string,
  name: string,
  collectionSlug: string,
  fulfilmentType: FulfilmentType,
  priceRupees: number | null,
  image: FileRef | null,
): Product {
  return {
    id: `prd-${slug}`,
    slug,
    name,
    description: 'Sample product used for local layout testing.',
    collectionId: `col-${collectionSlug}`,
    subcategoryId: null,
    fulfilmentType,
    status: 'published',
    images: image ? [image] : [],
    variants:
      priceRupees === null
        ? []
        : [
            {
              id: `var-${slug}`,
              sku: `SAMPLE-${slug}`,
              size: null,
              colour: null,
              design: null,
              pricePaise: priceRupees * 100,
              comparePricePaise: null,
              inStock: true,
              stockQuantity: null,
            },
          ],
    leadTimeDays: null,
    customisationFields: [],
    isFeatured: true,
    ratingAverage: null,
    ratingCount: 0,
  };
}

const PRODUCTS: Product[] = [
  product('solstice-sculpted-wave-rug', 'Solstice Sculpted Wave Rug', 'custom-rugs', 'made_to_order', 8999,
    photo('hero-rug', 1376, 768, 'Solstice Sculpted Wave Rug')),
  product('vow-botanical-wedding-rug', 'Vow & Botanical Wedding Rug', 'wedding', 'made_to_order', 7499,
    photo('wedding-rug', 1200, 896, 'Vow and Botanical Wedding Rug')),
  product('golden-soul-pet-portrait', 'Golden Soul Pet Portrait', 'pet-portraits', 'quotation_only', null,
    photo('pet-portrait', 896, 1200, 'Golden Soul Pet Portrait')),
  product('heirloom-occasion-gift-hamper', 'The Heirloom Occasion Hamper', 'gift-hampers', 'ready_made', 3499,
    null), // no hamper photograph yet
];

export async function getCollections(): Promise<Collection[]> {
  return COLLECTIONS.filter((item) => item.isVisible).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return PRODUCTS.filter((item) => item.isFeatured && item.status === 'published');
}

/** Published products with these ids, in the order given. */
export async function getProductsByIds(ids: Uuid[]): Promise<Product[]> {
  return ids.flatMap((id) => PRODUCTS.filter((item) => item.id === id && item.status === 'published'));
}
