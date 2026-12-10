import type { Product, FileRef } from '@nat/contracts/entities';
import type { FulfilmentType } from '@nat/contracts/enums';
import { cutout, photo } from '@/shared/lib/photos';

/*
 * Sample pieces, shown under "Featured pieces" when the backend cannot be reached or nothing is
 * featured yet. They carry
 * no prices and cannot be bought: each one links to its collection.
 */
function piece(slug: string, name: string, collection: string, fulfilmentType: FulfilmentType, image: FileRef): Product {
  return {
    id: `built-in-${slug}`,
    slug,
    name,
    description: 'Sample piece.',
    collectionId: `built-in-${collection}`,
    subcategoryId: null,
    fulfilmentType,
    status: 'published',
    images: [image],
    variants: [],
    leadTimeDays: null,
    customisationFields: [],
    isFeatured: true,
    ratingAverage: null,
    ratingCount: 0,
    createdAt: new Date(0).toISOString(),
  };
}

export const BUILT_IN_FEATURED: Product[] = [
  piece('biscuit-rug', 'Biscuit Rug', 'custom-rugs', 'made_to_order', cutout('rug-biscuit', 'Biscuit Rug')),
  piece('couple-monogram-wedding-piece', 'Couple Monogram Piece', 'wedding', 'made_to_order', cutout('wedding-monogram', 'Couple Monogram Piece')),
  piece('golden-soul-pet-portrait', 'Golden Soul Pet Portrait', 'pet-portraits', 'quotation_only', photo('pet-portrait', 896, 1200, 'Golden Soul Pet Portrait')),
  piece('panda-spectacle-holder', 'Panda Spectacle Holder', 'mini-crafts', 'ready_made', cutout('mini-panda-holder', 'Panda Spectacle Holder')),
];
