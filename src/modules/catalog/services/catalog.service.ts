import type { Collection, FileRef, Product, Subcategory, Uuid } from '@nat/contracts/entities';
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
    cutout('wedding-monogram', 'Tufted wedding monogram reading S and S, Sai and Sravani, with a floral border')),
  collection(2, 'custom-frames', 'Custom Frames', 'Framed tufted artwork and mirrors, made around your idea.',
    cutout('frame-jersey-seven', 'Framed tufted jersey with a blue number seven and the words Thank You Thala')),
  collection(3, 'pet-portraits', 'Custom Pet Portraits', 'Every whisker, ear tilt and soulful gaze held in yarn.',
    photo('pet-portrait', 896, 1200, 'Tufted portrait of a golden retriever on a plum background')),
  collection(4, 'mini-crafts', 'Mini Crafts', 'Small tufted pieces for desks, bags and gifting.',
    cutout('mini-panda-holder', 'Tufted panda face holder with a pair of spectacles resting on it')),
  collection(5, 'custom-rugs', 'Custom Rugs', 'Sculpted rugs in the shapes and characters you love.',
    cutout('rug-web-hero', 'Round tufted rug showing a red masked hero in front of a web')),
];

function subcategory(collectionSlug: string, sortOrder: number, slug: string, name: string): Subcategory {
  return { id: `sub-${slug}`, collectionId: `col-${collectionSlug}`, slug, name, sortOrder, isVisible: true };
}

/* SAMPLE: the shop names its own subcollections in the admin. */
const SUBCATEGORIES: Subcategory[] = [
  subcategory('wedding', 1, 'couple-monograms', 'Couple Monograms'),
  subcategory('custom-frames', 1, 'jersey-frames', 'Jersey Frames'),
  subcategory('custom-frames', 2, 'mirror-frames', 'Mirror Frames'),
  subcategory('pet-portraits', 1, 'dog-portraits', 'Dog Portraits'),
  subcategory('mini-crafts', 1, 'desk-holders', 'Desk Holders'),
  subcategory('mini-crafts', 2, 'mats', 'Mats'),
  subcategory('custom-rugs', 1, 'food-shapes', 'Food Shapes'),
  subcategory('custom-rugs', 2, 'character-rugs', 'Character Rugs'),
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

/** Which subcollection each sample piece sits in. */
const PRODUCT_SUBCATEGORY: Record<string, string> = {
  'biscuit-rug': 'food-shapes',
  'couple-monogram-wedding-piece': 'couple-monograms',
  'golden-soul-pet-portrait': 'dog-portraits',
  'panda-spectacle-holder': 'desk-holders',
  'framed-jersey-tribute': 'jersey-frames',
  'bow-mirror-frame': 'mirror-frames',
  'game-controller-mats': 'mats',
  'web-hero-round-rug': 'character-rugs',
};

const PRODUCTS: Product[] = [
  // Featured on the landing and home pages, in this order. Their prices are samples.
  product('biscuit-rug', 'Biscuit Rug', 'custom-rugs', 'made_to_order', 8999,
    cutout('rug-biscuit', 'Biscuit Rug')),
  product('couple-monogram-wedding-piece', 'Couple Monogram Piece', 'wedding', 'made_to_order', 7499,
    cutout('wedding-monogram', 'Couple Monogram Piece')),
  product('golden-soul-pet-portrait', 'Golden Soul Pet Portrait', 'pet-portraits', 'quotation_only', null,
    photo('pet-portrait', 896, 1200, 'Golden Soul Pet Portrait')),
  product('panda-spectacle-holder', 'Panda Spectacle Holder', 'mini-crafts', 'ready_made', 3499,
    cutout('mini-panda-holder', 'Panda Spectacle Holder')),
  piece('framed-jersey-tribute', 'Framed Jersey Tribute', 'custom-frames',
    cutout('frame-jersey-seven', 'Framed Jersey Tribute')),
  piece('bow-mirror-frame', 'Bow Mirror Frame', 'custom-frames',
    cutout('frame-bow-mirror', 'Bow Mirror Frame')),
  piece('game-controller-mats', 'Game Controller Mats', 'mini-crafts',
    cutout('mini-game-pads', 'Game Controller Mats')),
  piece('web-hero-round-rug', 'Web Hero Round Rug', 'custom-rugs',
    cutout('rug-web-hero', 'Web Hero Round Rug')),
].map((item) => ({ ...item, subcategoryId: `sub-${PRODUCT_SUBCATEGORY[item.slug]}` }));

export async function getCollections(): Promise<Collection[]> {
  return COLLECTIONS.filter((item) => item.isVisible).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return PRODUCTS.filter((item) => item.isFeatured && item.status === 'published');
}

/** The visible subcollections, in the order of the admin. */
export async function getSubcategories(): Promise<Subcategory[]> {
  return SUBCATEGORIES.filter((item) => item.isVisible).sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Every published product, featured pieces first. */
export async function getProducts(): Promise<Product[]> {
  return PRODUCTS.filter((item) => item.status === 'published');
}

/** A published product, its collection and the other published pieces in that collection. */
export async function getProductBySlug(
  slug: string,
): Promise<{ product: Product; collection: Collection | null; related: Product[] } | null> {
  const found = PRODUCTS.find((item) => item.slug === slug && item.status === 'published');
  if (!found) return null;
  const collection = COLLECTIONS.find((item) => item.id === found.collectionId && item.isVisible) ?? null;
  const related = PRODUCTS.filter(
    (item) => item.collectionId === found.collectionId && item.id !== found.id && item.status === 'published',
  );
  return { product: found, collection, related };
}

/*
 * SAMPLE: products have no "added on" date yet, so the newest pieces are picked by hand. Replace with
 * the API's newest published products (with pictures) once it exists.
 */
const NEW_SLUGS = ['bow-mirror-frame', 'game-controller-mats', 'biscuit-rug', 'panda-spectacle-holder'];

/** The newest published pieces that have a picture, newest first. */
export async function getNewProducts(): Promise<Product[]> {
  return NEW_SLUGS.flatMap((slug) =>
    PRODUCTS.filter((item) => item.slug === slug && item.status === 'published' && item.images.length > 0),
  );
}

/** A visible collection with its published pieces that have a picture. */
export async function getCollectionBySlug(slug: string): Promise<{ collection: Collection; products: Product[] } | null> {
  const found = COLLECTIONS.find((item) => item.slug === slug && item.isVisible);
  if (!found) return null;
  const products = PRODUCTS.filter(
    (item) => item.collectionId === found.id && item.status === 'published' && item.images.length > 0,
  );
  return { collection: found, products };
}

/** Published products with these ids, in the order given. */
export async function getProductsByIds(ids: Uuid[]): Promise<Product[]> {
  return ids.flatMap((id) => PRODUCTS.filter((item) => item.id === id && item.status === 'published'));
}
