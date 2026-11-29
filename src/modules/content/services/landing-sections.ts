import type { LandingContent } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import { cutout, photo } from '@/shared/lib/photos';

/*
 * SAMPLE DATA for the landing sections below the hero. The admin will manage it later.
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
    cta: { label: 'Start your custom order', href: routes.auth.loginThen(routes.customOrders.new()) },
    images: [
      cutout('frame-jersey-seven', 'Example of a framed tufted jersey'),
      photo('detail-pet', 1000, 1100, 'Example of a tufted pet portrait'),
    ],
    accent: cutout('rug-web-hero', ''),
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
        image: cutout('rug-biscuit', 'Tufted biscuit-shaped rug'),
      },
      {
        title: 'Yarn',
        caption: 'Colours are chosen to suit each piece.',
        image: cutout('frame-bow-mirror', 'Tufted mirror frame with a pink bow'),
      },
      {
        title: 'Carving',
        caption: 'The pile is trimmed so each shape has its own edge.',
        image: cutout('rug-web-hero', 'Round tufted rug with raised web lines'),
      },
      {
        title: 'Finishing',
        caption: 'Borders and raised details are shaped by hand.',
        image: cutout('wedding-monogram', 'Raised initials and flowers inside a tufted border'),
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
      id: 'sample-gallery-panda',
      caption: 'Spectacle holder',
      image: cutout('mini-panda-holder', 'Tufted panda holder with spectacles'),
      cutout: true,
    },
    {
      id: 'sample-gallery-rug',
      caption: 'Custom rug',
      image: cutout('rug-web-hero', 'Round tufted character rug'),
      cutout: true,
    },
    {
      id: 'sample-gallery-wedding',
      caption: 'Wedding gift',
      image: cutout('wedding-monogram', 'Tufted couple monogram'),
      cutout: true,
    },
    {
      id: 'sample-gallery-pads',
      caption: 'Desk mats',
      image: cutout('mini-game-pads', 'Tufted game controller mats'),
      cutout: true,
    },
    {
      id: 'sample-gallery-frame',
      caption: 'Framed keepsake',
      image: cutout('frame-jersey-seven', 'Framed tufted jersey'),
      cutout: true,
    },
    {
      id: 'sample-gallery-biscuit',
      caption: 'Shaped rug',
      image: cutout('rug-biscuit', 'Tufted biscuit-shaped rug'),
      cutout: true,
    },
  ],
  offerAccent: cutout('rug-biscuit', ''),
  bulk: {
    audiences: [
      'Wedding planners',
      'Event organisers',
      'Businesses',
      'Gift buyers',
      'Anyone ordering several custom pieces',
    ],
    cta: { label: 'Request a bulk quotation', href: routes.auth.loginThen(routes.customOrders.newBulk()) },
  },
};

/*
 * SAMPLE DATA for the About story's photograph ribbon (story-section.tsx): 3:2 crops of the studio
 * photographs. The first six are captioned in the grid it ends on.
 */
export const STORY_RIBBON = {
  headline: ['Every thread', 'has a story'] as [string, string],
  portrait: { src: '/images/story/portrait.webp', alt: 'Hands guiding a tufting gun through stretched cloth' },
  pictures: [
    { src: '/images/story/studio-craft.webp', title: 'Tufting' },
    { src: '/images/story/detail-yarn.webp', title: 'Yarn' },
    { src: '/images/story/detail-rug.webp', title: 'Carving' },
    { src: '/images/story/detail-wedding.webp', title: 'Finishing' },
    { src: '/images/story/wedding-rug.webp', title: 'Wedding keepsakes' },
    { src: '/images/story/pet-portrait.webp', title: 'Pet portraits' },
    { src: '/images/story/hero-rug.webp', title: 'Rugs' },
    { src: '/images/story/custom-portrait.webp', title: 'Portraits' },
    { src: '/images/story/detail-pet.webp', title: 'Details' },
  ],
};
