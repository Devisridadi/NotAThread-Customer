/*
 * The parts of the landing page that belong to the website itself: the two ways of buying, the story
 * frames, the cut-outs beside offers and bulk orders. Words and pictures the admin edits come from the API,
 * with the defaults in the shared contracts.
 */
import type { LandingContent } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import { cutout, photo } from '@/shared/lib/photos';

export const LANDING_FIXED: Pick<LandingContent, 'processPaths' | 'gallery' | 'offerAccent' | 'bulk'> & {
  storyFrames: LandingContent['story']['frames'];
  pullQuote: string;
} = {
  storyFrames: [
    { title: 'Tufting', caption: 'The design is drawn on stretched cloth and filled with yarn.', image: cutout('rug-biscuit', 'Tufted biscuit-shaped rug') },
    { title: 'Yarn', caption: 'Colours are chosen to suit each piece.', image: cutout('frame-bow-mirror', 'Tufted mirror frame with a pink bow') },
    { title: 'Carving', caption: 'The pile is trimmed so each shape has its own edge.', image: cutout('rug-web-hero', 'Round tufted rug with raised web lines') },
    { title: 'Finishing', caption: 'Borders and raised details are shaped by hand.', image: cutout('wedding-monogram', 'Raised initials and flowers inside a tufted border') },
  ],
  pullQuote: 'Crafted one at a time, never mass produced.',
  processPaths: [
    {
      title: 'Ready-made',
      steps: [
        { title: 'Explore', body: 'Browse the collections and ready pieces.' },
        { title: 'Select', body: 'Choose the product you want.' },
        { title: 'Order', body: 'Send your cart to us on WhatsApp.' },
        { title: 'Receive', body: 'Your handmade product is delivered to you.' },
      ],
    },
    {
      title: 'Made for you',
      steps: [
        { title: 'Share your idea', body: 'Tell us on WhatsApp what you imagine.' },
        { title: 'Submit details', body: 'Send photographs, size and colours.' },
        { title: 'Get a quotation', body: 'We review it and send a price.' },
        { title: 'Confirm', body: 'Accept the quotation to order.' },
        { title: 'Follow progress', body: 'We share updates on WhatsApp.' },
        { title: 'Receive', body: 'Your finished piece arrives.' },
      ],
    },
  ],
  // Cut-outs of the studio's own pieces, drawn behind the bulk order section.
  gallery: [
    { id: 'piece-pet', caption: 'Pet portrait', image: photo('pet-portrait', 896, 1200, 'Pet portrait displayed in a wall niche'), cutout: false },
    { id: 'piece-panda', caption: 'Spectacle holder', image: cutout('mini-panda-holder', 'Tufted panda holder with spectacles'), cutout: true },
    { id: 'piece-rug', caption: 'Custom rug', image: cutout('rug-web-hero', 'Round tufted character rug'), cutout: true },
    { id: 'piece-wedding', caption: 'Wedding gift', image: cutout('wedding-monogram', 'Tufted couple monogram'), cutout: true },
    { id: 'piece-pads', caption: 'Desk mats', image: cutout('mini-game-pads', 'Tufted game controller mats'), cutout: true },
    { id: 'piece-frame', caption: 'Framed keepsake', image: cutout('frame-jersey-seven', 'Framed tufted jersey'), cutout: true },
    { id: 'piece-biscuit', caption: 'Shaped rug', image: cutout('rug-biscuit', 'Tufted biscuit-shaped rug'), cutout: true },
  ],
  offerAccent: cutout('rug-biscuit', ''),
  bulk: {
    audiences: ['Wedding planners', 'Event organisers', 'Businesses', 'Gift buyers', 'Anyone ordering several custom pieces'],
    cta: { label: 'Request a bulk quotation', href: routes.customOrders.newBulk() },
  },
};

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 27 ---
//         { title: 'Order', body: 'Place your order from the cart.' },

// --- was at line 34 ---
//         { title: 'Share your idea', body: 'Describe what you imagine.' },
//         { title: 'Submit details', body: 'Add photographs, size and colours.' },

// --- was at line 38 ---
//         { title: 'Follow progress', body: 'See each stage in your account.' },

// --- was at line 56 ---
//     cta: { label: 'Request a bulk quotation', href: routes.auth.loginThen(routes.customOrders.newBulk()) },
