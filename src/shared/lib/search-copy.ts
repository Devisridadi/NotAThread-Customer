/*
 * Words for search engines and for visitors who arrive from them. The admin's own collection names and
 * descriptions stay on the page; these add the words people search with. Facts only: what the shop makes,
 * where it is and how ordering works.
 */

export interface CollectionCopy {
  /** The title in search results, without the shop's name. */
  title: string;
  description: string;
  /** Read below the pieces. */
  about: { heading: string; body: string[] };
}

const COLLECTIONS: Record<string, CollectionCopy> = {
  wedding: {
    title: 'Tufted Wedding Gifts, Name Boards & Welcome Signs',
    description: 'Handmade tufted wedding gifts: couple initials, name boards, welcome signs and wall hangings, made to order in Visakhapatnam and Anakapalli.',
    about: {
      heading: 'Personalised tufted wedding gifts',
      body: [
        'Welcome signs for the entrance, couple initials for the stage, name boards and wall hangings to keep at home afterwards. Each one is tufted by hand in yarn, in your colours.',
        'Send us your names, wedding date and theme, and we make a design for you. For many guests or a whole event, ask us for a bulk price.',
      ],
    },
  },
  'custom-frames': {
    title: 'Custom Tufted Frames & Wall Art',
    description: 'Handmade tufted frames and wall art: jerseys, words and artwork in yarn. Made in Visakhapatnam and Anakapalli, delivered worldwide.',
    about: {
      heading: 'Tufted wall art, framed and ready to hang',
      body: [
        'A tufted frame is a picture made of yarn: soft, raised and full of colour. We make jerseys with your name and number, favourite words, and artwork from your own drawing or photo.',
        'Tell us the size of your wall and the colours of your room, and we suggest what will suit it.',
      ],
    },
  },
  'pet-portraits': {
    title: 'Custom Pet Portrait Rugs & Wall Art',
    description: 'Your dog or cat as a handmade tufted portrait: rugs and 3D wall art made from your photo in Visakhapatnam and Anakapalli.',
    about: {
      heading: 'A portrait of your pet, made from your photo',
      body: [
        'We turn a photo of your dog or cat into a tufted portrait, as a rug for the floor or raised wall art. The markings, ears and eyes follow your photo.',
        'The best photo is taken in daylight, at your pet’s own height, with the whole face showing. It also makes a thoughtful gift for a pet lover, or a way to remember a pet you miss.',
      ],
    },
  },
  'mini-crafts': {
    title: 'Tufted Coasters, Desk Mats & Small Gifts',
    description: 'Small handmade tufted gifts: coasters, desk mats, mirrors and holders. Made to order in Visakhapatnam and Anakapalli, single or in bulk.',
    about: {
      heading: 'Small tufted gifts for desks and homes',
      body: [
        'Coasters, desk mats, little mirrors and holders, each tufted by hand. They are easy gifts for birthdays, housewarmings and friends who love games.',
        'Need many of the same design, for return gifts or your team? We make small pieces in bulk too, with your logo or initials.',
      ],
    },
  },
  'custom-rugs': {
    title: 'Custom Tufted Rugs Made to Order',
    description: 'Handmade tufted rugs in any shape, size and colour: words, waves or your own idea. Made in Visakhapatnam and Anakapalli, delivered worldwide.',
    about: {
      heading: 'Custom tufted rugs in your shape, size and colours',
      body: [
        'A rug does not have to be a rectangle. We tuft rugs in the shape of words, waves or your own drawing, for bedrooms, living rooms, gaming rooms and shops.',
        'Pick a design from this page and change its size or colours, or send us a picture of your idea. We reply with a price before anything is made.',
      ],
    },
  },
};

/** Copy for a collection. One the admin adds later gets words made from its own name. */
export function collectionCopy(collection: { slug: string; name: string; description: string | null }): CollectionCopy {
  return (
    COLLECTIONS[collection.slug] ?? {
      title: /tuft/i.test(collection.name) ? collection.name : `${collection.name}: Handmade Tufted Pieces`,
      description: `${collection.description ? `${collection.description.replace(/[.\s]+$/, '')}. ` : ''}Handmade tufted pieces from Visakhapatnam and Anakapalli, delivered worldwide.`,
      about: {
        heading: `${collection.name}, made by hand`,
        body: ['Every piece is tufted by hand in yarn. Choose one from this page, or send us your idea and we reply with a price on WhatsApp.'],
      },
    }
  );
}

/** A product's title in search results. Its name comes first; "tufted" is added when the name leaves it out. */
export function productTitle(name: string): string {
  const clean = name.trim().replace(/[.\s]+$/, '').replace(/^["“](.*)["”]$/, '$1');
  return /tuft/i.test(clean) ? clean : `${clean} – Handmade Tufted Piece`;
}

/** What people ask before they order. Shown on the shop page. */
export const SHOP_QUESTIONS: { question: string; answer: string }[] = [
  {
    question: 'What is a tufted rug or tufted wall art?',
    answer: 'Yarn is pushed through stretched cloth with a tufting gun, trimmed and shaped by hand. The result is soft and thick, and can be any shape or picture.',
  },
  {
    question: 'Can you make a piece from my own photo or idea?',
    answer: 'Yes. Use the custom order form to tell us your idea, then send your photos on WhatsApp. We reply with a price, and you decide whether to go ahead.',
  },
  {
    question: 'How do I order?',
    answer: 'Choose a piece and press “Buy on WhatsApp”, or add several to your cart and send it to us. We confirm the details, the delivery charge and the payment with you in the chat.',
  },
  {
    question: 'Where do you deliver?',
    answer: 'We are based in Visakhapatnam and Anakapalli in Andhra Pradesh, and we deliver worldwide.',
  },
  {
    question: 'Do you take bulk orders?',
    answer: 'Yes, for weddings, events, gifts and businesses. Tell us the quantity and the date in the bulk order form for a bulk price.',
  },
];
