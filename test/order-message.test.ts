import { describe, expect, it } from 'vitest';
import { orderMessage, type OrderIdea } from '@/shared/lib/order-message';
import { whatsappLink } from '@/shared/lib/whatsapp';

const idea: OrderIdea = { kind: 'custom', name: ' Asha ', about: 'Pet portrait', idea: 'My dog Bruno & his ball', quantity: '1', size: '', colours: 'Brown', words: '', neededBy: '2027-01-31', place: 'Vizag', photos: true };

describe('orderMessage', () => {
  it('writes only what was filled in', () => {
    const text = orderMessage(idea);
    expect(text).toContain('I am Asha. I would like to place a custom order.');
    expect(text).toContain('*What to make:* Pet portrait');
    expect(text).toContain('*Needed by:* 31 January 2027');
    expect(text).not.toContain('Size');
    expect(text).not.toContain('Names or words');
  });

  it('says that photos follow only when there are photos', () => {
    expect(orderMessage(idea).endsWith('I am sending my photos next.')).toBe(true);
    expect(orderMessage({ ...idea, photos: false })).not.toContain('photos');
  });

  it('names a bulk order and leaves out a date that is not one', () => {
    const text = orderMessage({ ...idea, kind: 'bulk', about: 'Wedding planners', quantity: '50', neededBy: 'soon' });
    expect(text).toContain('a bulk order');
    expect(text).toContain('*Order for:* Wedding planners');
    expect(text).not.toContain('Needed by');
  });

  it('survives the trip into a WhatsApp address', () => {
    const link = new URL(whatsappLink('+919014202554', orderMessage({ ...idea, idea: 'नमस्ते & 50% #1 +\nnew line' })));
    expect(link.pathname).toBe('/919014202554');
    expect(link.searchParams.get('text')).toContain('नमस्ते & 50% #1 +\nnew line');
  });
});
