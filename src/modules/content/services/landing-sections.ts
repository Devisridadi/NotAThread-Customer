import type { LandingContent } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import { photo } from '@/shared/lib/photos';
import { localImage } from './local-image';

/*
 * SAMPLE DATA for the landing sections below the hero. The admin will manage it later.
 * The cut-outs come from the approved hero mock-up.
 */
export const LANDING_SECTIONS: Omit<LandingContent, 'hero' | 'sky' | 'offers'> = {
  headings: {
    collections: {
      eyebrow: 'Our collections',
      title: 'Five worlds, one thread',
      intro: 'Choose where to begin. Every collection can be made around your colours, names and memories.',
    },
    featured: { eyebrow: 'Sample products and prices', title: 'Featured pieces', intro: null },
    customise: {
      eyebrow: 'Made around you',
      title: 'Customise your own',
      intro: 'Send us your idea and a reference photograph. We review it and send you a quotation to accept or decline.',
    },
    process: { eyebrow: 'How it works', title: 'Two paths to your piece', intro: null },
    gallery: {
      eyebrow: 'Customer creations',
      title: 'Pieces that found a home',
      intro: 'Preview only. These are sample pictures until real customer photographs are added.',
    },
    offers: { eyebrow: 'Samples', title: 'Offers and highlights', intro: null },
    bulk: {
      eyebrow: 'Bulk and event orders',
      title: 'Many pieces, one story',
      intro: 'Tell us the occasion, quantity and date. We reply with a bulk quotation.',
    },
    reviews: { eyebrow: 'Sample reviews', title: 'What customers say', intro: null },
    contact: { eyebrow: 'Get in touch', title: 'Talk to us', intro: null },
  },
  customise: {
    steps: [
      {
        label: 'Choose a product',
        title: 'What shall we make?',
        body: 'Start with the kind of piece you have in mind.',
        examples: ['Wedding piece', 'Custom frame', 'Pet portrait', 'Mini craft', 'Custom rug'],
      },
      {
        label: 'Share a reference',
        title: 'Share a reference picture',
        body: 'A photograph or sketch shows us the face, shape or mood you want.',
        examples: ['Your pet', 'A couple', 'Your room', 'A sketch'],
      },
      {
        label: 'Pick your options',
        title: 'Size, colours and design',
        body: 'Tell us how large it should be, which colours you like and the style you prefer.',
        examples: ['Size', 'Yarn colours', 'Shape', 'Names and dates'],
      },
      {
        label: 'Describe it',
        title: 'Tell us about it',
        body: 'Add anything we should know: who it is for, where it will go and when you need it.',
        examples: ['The occasion', 'The room', 'The date'],
      },
      {
        label: 'Request a quote',
        title: 'Ask for your quotation',
        body: 'We review your request and send a price to your account. You choose whether to accept it.',
        examples: ['Review', 'Quotation', 'Your decision'],
      },
    ],
    cta: { label: 'Start your custom order', href: routes.customOrders.new() },
    images: [
      photo('custom-portrait', 896, 1200, 'Example of a tufted line portrait of a couple'),
      photo('detail-pet', 1000, 1100, 'Example of a tufted pet portrait'),
    ],
    accent: localImage('hero/orbit/violet-bloom.webp', 591, 474, ''),
  },
  story: {
    eyebrow: 'Behind the threads',
    title: 'Every thread has a story',
    paragraphs: [
      'Not a Thread began with a simple belief: the objects inside our homes should carry warmth, memory and human touch.',
      'We turn ordinary yarn into handmade art: wedding keepsakes, custom frames, soulful pet portraits, mini crafts and expressive tufted rugs.',
    ],
    pullQuote: 'Crafted one at a time, never mass produced.',
    frames: [
      {
        title: 'Tufting',
        caption: 'The design is drawn on stretched cloth and filled with yarn.',
        image: photo('studio-craft', 1200, 896, 'Hands trimming a tufted rug on a wooden frame beside yarn cones'),
      },
      {
        title: 'Yarn',
        caption: 'Colours are chosen to suit each piece.',
        image: photo('detail-yarn', 1100, 1100, 'Cones of plum, cream, tan and lavender yarn beside a tufting frame'),
      },
      {
        title: 'Carving',
        caption: 'The pile is trimmed so each shape has its own edge.',
        image: photo('detail-rug', 1200, 900, 'Carved edges between plum, lavender and cream yarn'),
      },
      {
        title: 'Finishing',
        caption: 'Borders and raised details are shaped by hand.',
        image: photo('detail-wedding', 1100, 1100, 'Raised rings inside a floral border'),
      },
    ],
  },
  processPaths: [
    {
      title: 'Ready-made',
      steps: [
        { title: 'Explore', body: 'Browse the collections and ready pieces.' },
        { title: 'Select', body: 'Choose the product you want.' },
        { title: 'Order', body: 'Place your order from the cart.' },
        { title: 'Receive', body: 'Your handmade product is delivered to you.' },
      ],
    },
    {
      title: 'Made for you',
      steps: [
        { title: 'Share your idea', body: 'Describe what you imagine.' },
        { title: 'Submit details', body: 'Add photographs, size and colours.' },
        { title: 'Get a quotation', body: 'We review it and send a price.' },
        { title: 'Confirm', body: 'Accept the quotation to order.' },
        { title: 'Follow progress', body: 'See each stage in your account.' },
        { title: 'Receive', body: 'Your finished piece arrives.' },
      ],
    },
  ],
  gallery: [
    {
      id: 'sample-gallery-pet',
      caption: 'Pet portrait',
      image: photo('pet-portrait', 896, 1200, 'Pet portrait displayed in a wall niche'),
      cutout: false,
    },
    {
      id: 'sample-gallery-ruby',
      caption: 'Flower piece',
      image: localImage('hero/orbit/ruby-bloom.webp', 684, 450, 'Flower-shaped tufted piece in ruby and blush'),
      cutout: true,
    },
    {
      id: 'sample-gallery-rug',
      caption: 'Custom rug',
      image: photo('detail-rug', 1200, 900, 'Flowing wave rug seen up close'),
      cutout: false,
    },
    {
      id: 'sample-gallery-wedding',
      caption: 'Wedding gift',
      image: photo('wedding-rug', 1200, 896, 'Wedding rug with dried flowers beside it'),
      cutout: false,
    },
    {
      id: 'sample-gallery-portrait',
      caption: 'Personalised portrait',
      image: photo('custom-portrait', 896, 1200, 'Line portrait of a couple in a warm room'),
      cutout: false,
    },
    {
      id: 'sample-gallery-wave',
      caption: 'Wave piece',
      image: localImage('hero/orbit/wave-rug.webp', 660, 423, 'Square tufted piece with olive and blush waves'),
      cutout: true,
    },
    {
      id: 'sample-gallery-room',
      caption: 'Living room rug',
      image: photo('hero-rug', 1376, 768, 'Large wave rug in a sunlit room'),
      cutout: false,
    },
  ],
  offerAccent: localImage('hero/orbit/violet-bloom.webp', 591, 474, ''),
  bulk: {
    audiences: [
      'Wedding planners',
      'Event organisers',
      'Businesses',
      'Gift buyers',
      'Anyone ordering several custom pieces',
    ],
    cta: { label: 'Request a bulk quotation', href: routes.customOrders.newBulk() },
  },
};
