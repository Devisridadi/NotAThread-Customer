import { describe, expect, it } from 'vitest';
import { collectionCopy, productTitle } from '@/shared/lib/search-copy';

describe('search copy', () => {
  it.each(['wedding', 'custom-frames', 'pet-portraits', 'mini-crafts', 'custom-rugs'])('keeps %s short enough for search results', (slug) => {
    const copy = collectionCopy({ slug, name: slug, description: null });
    expect(copy.title.length).toBeLessThanOrEqual(52);
    expect(copy.description.length).toBeGreaterThan(110);
    expect(copy.description.length).toBeLessThanOrEqual(160);
    expect(copy.description).toContain('Visakhapatnam and Anakapalli');
  });

  it('writes words for a collection the admin adds', () => {
    const copy = collectionCopy({ slug: 'baby-gifts', name: 'Baby Gifts', description: 'Soft pieces for a nursery.' });
    expect(copy.title).toBe('Baby Gifts: Handmade Tufted Pieces');
    expect(copy.description.startsWith('Soft pieces for a nursery. Handmade')).toBe(true);
  });

  it('adds what a product is only when its name leaves it out', () => {
    expect(productTitle('cup holders')).toBe('cup holders – Handmade Tufted Piece');
    expect(productTitle('"YOU LOOK GOOD"')).toBe('YOU LOOK GOOD – Handmade Tufted Piece');
    expect(productTitle('Chill Cartoon Tufted Rug')).toBe('Chill Cartoon Tufted Rug');
  });
});
