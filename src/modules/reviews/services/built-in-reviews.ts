import type { FeaturedReview } from '@nat/contracts/content/landing';
import { cutout, photo } from '@/shared/lib/photos';

/*
 * SAMPLE reviews, not real customer feedback. Shown on the landing page only when the backend cannot
 * be reached. The names say "Sample" on purpose. Remove them before the public launch.
 */
const SAMPLES: [string, FeaturedReview['rating'], string, FeaturedReview['image']][] = [
  ['Biscuit Rug', 5, 'Sample review: the rug looks just like the biscuit and is soft underfoot.', cutout('rug-biscuit', 'Biscuit Rug')],
  ['Golden Soul Pet Portrait', 5, 'Sample review: the portrait caught our dog’s face from a few phone photos.', photo('pet-portrait', 896, 1200, 'Golden Soul Pet Portrait')],
  ['Couple Monogram Piece', 5, 'Sample review: used on the wedding stage, then kept in the living room.', cutout('wedding-monogram', 'Couple Monogram Piece')],
  ['Panda Spectacle Holder', 4, 'Sample review: cute and sturdy, and the glasses finally have a home.', cutout('mini-panda-holder', 'Panda Spectacle Holder')],
  ['Framed Jersey Tribute', 5, 'Sample review: the stitching on the number is very neat.', cutout('frame-jersey-seven', 'Framed Jersey Tribute')],
  ['Bow Mirror Frame', 5, 'Sample review: the bow is fluffy and the shade is just right.', cutout('frame-bow-mirror', 'Bow Mirror Frame')],
  ['Game Controller Mats', 5, 'Sample review: they stay put on the desk and the buttons are lovely.', cutout('mini-game-pads', 'Game Controller Mats')],
  ['Web Hero Round Rug', 5, 'Sample review: thick, bright and easy to live with.', cutout('rug-web-hero', 'Web Hero Round Rug')],
];

export const BUILT_IN_REVIEWS: FeaturedReview[] = SAMPLES.map(([productName, rating, body, image], index) => ({
  id: `built-in-review-${index + 1}`,
  userDisplayName: `Sample customer ${index + 1}`,
  productName,
  rating,
  body,
  image,
}));
