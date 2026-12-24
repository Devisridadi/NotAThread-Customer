import { describe, expect, it } from 'vitest';
import { photo, photoSrcSet } from '@/shared/lib/photos';

const upload = (width: number, height: number) => ({
  id: 'a', url: '/a.webp', mimeType: 'image/webp', width, height, alt: null, thumbUrl: '/a-320.webp', mediumUrl: '/a-800.webp',
});

describe('photoSrcSet', () => {
  it('gives the real width of each copy of a tall picture', () => {
    expect(photoSrcSet(upload(1024, 1536))).toBe('/a-320.webp 213w, /a-800.webp 533w, /a.webp 1024w');
  });
  it('gives the real width of each copy of a wide picture', () => {
    expect(photoSrcSet(upload(1600, 1200))).toBe('/a-320.webp 320w, /a-800.webp 800w, /a.webp 1600w');
  });
  it('lists a small picture once', () => {
    expect(photoSrcSet(upload(225, 300))).toBe('/a-320.webp 225w');
  });
  it('is empty for a picture without copies', () => {
    expect(photoSrcSet(photo('x', 10, 10, ''))).toBeNull();
  });
});
