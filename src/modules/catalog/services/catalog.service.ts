import type { Collection, FileRef, Product, Uuid } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { cutout, photo } from '@/shared/lib/photos';

/*
 * SAMPLE DATA (names and prices are placeholders). Replace the bodies with calls to
 * GET /collections and GET /products once the API exists.
 */

function collection(sortOrder: number, slug: string, name: string, description: string, image: FileRef | null): Collection {
  return { id: `col-${slug}`, slug, name, description, image, sortOrder, isVisible: true };
}

const COLLECTIONS: Collection[] = [
  collection(1, 'wedding', 'Wedding', 'Couple monograms, names and floral borders spun in wool.',
    cutout('wedding-monogram', 1400, 889, 'Tufted wedding monogram reading S and S, Sai and Sravani, with a floral border')),
  collection(2, 'custom-frames', 'Custom Frames', 'Framed tufted artwork and mirrors, made around your idea.',
    cutout('frame-jersey-seven', 974, 1400, 'Framed tufted jersey with a blue number seven and the words Thank You Thala')),
  collection(3, 'pet-portraits', 'Custom Pet Portraits', 'Every whisker, ear tilt and soulful gaze held in yarn.',
    photo('pet-portrait', 896, 1200, 'Tufted portrait of a golden retriever on a plum background')),
  collection(4, 'mini-crafts', 'Mini Crafts', 'Small tufted pieces for desks, bags and gifting.',
    cutout('mini-panda-holder', 1400, 708, 'Tufted panda face holder with a pair of spectacles resting on it')),
  collection(5, 'custom-rugs', 'Custom Rugs', 'Sculpted rugs in the shapes and characters you love.',
    cutout('rug-web-hero', 1206, 1232, 'Round tufted rug showing a red masked hero in front of a web')),
];

function product(
  slug: string,
  name: string,
  collectionSlug: string,
  fulfilmentType: FulfilmentType,
  priceRupees: number | null,
  image: FileRef | null,
  isFeatured = true,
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
    isFeatured,
    ratingAverage: null,
    ratingCount: 0,
  };
}

/** A piece shown inside its collection. It has no price until the shop sets one. */
function piece(slug: string, name: string, collectionSlug: string, image: FileRef): Product {
  return product(slug, name, collectionSlug, 'quotation_only', null, image, false);
}

const PRODUCTS: Product[] = [
  piece('couple-monogram-wedding-piece', 'Couple Monogram Piece', 'wedding',
    cutout('wedding-monogram', 1400, 889, 'Couple Monogram Piece')),
  piece('framed-jersey-tribute', 'Framed Jersey Tribute', 'custom-frames',
    cutout('frame-jersey-seven', 974, 1400, 'Framed Jersey Tribute')),
  piece('bow-mirror-frame', 'Bow Mirror Frame', 'custom-frames',
    cutout('frame-bow-mirror', 1115, 1147, 'Bow Mirror Frame')),
  piece('panda-spectacle-holder', 'Panda Spectacle Holder', 'mini-crafts',
    cutout('mini-panda-holder', 1400, 708, 'Panda Spectacle Holder')),
  piece('game-controller-mats', 'Game Controller Mats', 'mini-crafts',
    cutout('mini-game-pads', 1400, 428, 'Game Controller Mats')),
  piece('web-hero-round-rug', 'Web Hero Round Rug', 'custom-rugs',
    cutout('rug-web-hero', 1206, 1232, 'Web Hero Round Rug')),
  piece('biscuit-rug', 'Biscuit Rug', 'custom-rugs',
    cutout('rug-biscuit', 1400, 732, 'Biscuit Rug')),
  product('solstice-sculpted-wave-rug', 'Solstice Sculpted Wave Rug', 'custom-rugs', 'made_to_order', 8999,
    photo('hero-rug', 1376, 768, 'Solstice Sculpted Wave Rug')),
  product('vow-botanical-wedding-rug', 'Vow & Botanical Wedding Rug', 'wedding', 'made_to_order', 7499,
    photo('wedding-rug', 1200, 896, 'Vow and Botanical Wedding Rug')),
  product('golden-soul-pet-portrait', 'Golden Soul Pet Portrait', 'pet-portraits', 'quotation_only', null,
    photo('pet-portrait', 896, 1200, 'Golden Soul Pet Portrait')),
  product('heirloom-occasion-gift-hamper', 'The Heirloom Occasion Hamper', 'mini-crafts', 'ready_made', 3499,
    null), // no hamper photograph yet
];

export async function getCollections(): Promise<Collection[]> {
  return COLLECTIONS.filter((item) => item.isVisible).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return PRODUCTS.filter((item) => item.isFeatured && item.status === 'published');
}

/** A visible collection with its published pieces, those with a picture first. */
export async function getCollectionBySlug(slug: string): Promise<{ collection: Collection; products: Product[] } | null> {
  const found = COLLECTIONS.find((item) => item.slug === slug && item.isVisible);
  if (!found) return null;
  const products = PRODUCTS.filter((item) => item.collectionId === found.id && item.status === 'published');
  return { collection: found, products: products.sort((a, b) => Number(a.images.length === 0) - Number(b.images.length === 0)) };
}

/** Published products with these ids, in the order given. */
export async function getProductsByIds(ids: Uuid[]): Promise<Product[]> {
  return ids.flatMap((id) => PRODUCTS.filter((item) => item.id === id && item.status === 'published'));
}
