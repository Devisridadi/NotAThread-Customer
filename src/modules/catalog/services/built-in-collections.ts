import type { CollectionWithSubcategories } from '@nat/contracts/catalog';
import type { FileRef } from '@nat/contracts/entities';
import { cutout, photo } from '@/shared/lib/photos';

/*
 * The five collections as they ship with the website. Shown when the backend cannot be reached or has
 * no collections yet, so the landing page keeps its flying saucer and cards. Once the admin adds a
 * collection, the backend's list is used.
 */
function collection(sortOrder: number, slug: string, name: string, description: string, image: FileRef): CollectionWithSubcategories {
  return { id: `built-in-${slug}`, slug, name, description, image, sortOrder, isVisible: true, subcategories: [] };
}

export const BUILT_IN_COLLECTIONS: CollectionWithSubcategories[] = [
  collection(1, 'wedding', 'Wedding', 'Couple monograms, names and floral borders spun in wool.',
    cutout('wedding-monogram', 'Tufted wedding monogram reading S and S, with a floral border')),
  collection(2, 'custom-frames', 'Custom Frames', 'Framed tufted artwork and mirrors, made around your idea.',
    cutout('frame-jersey-seven', 'Framed tufted jersey with a blue number seven')),
  collection(3, 'pet-portraits', 'Custom Pet Portraits', 'Every whisker, ear tilt and soulful gaze held in yarn.',
    photo('pet-portrait', 896, 1200, 'Tufted portrait of a golden retriever on a plum background')),
  collection(4, 'mini-crafts', 'Mini Crafts', 'Small tufted pieces for desks, bags and gifting.',
    cutout('mini-panda-holder', 'Tufted panda face holder with a pair of spectacles')),
  collection(5, 'custom-rugs', 'Custom Rugs', 'Sculpted rugs in the shapes and characters you love.',
    cutout('rug-web-hero', 'Round tufted rug showing a red masked hero in front of a web')),
];
