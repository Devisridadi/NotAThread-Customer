/** The WhatsApp message a custom or bulk order starts with, written from the form on the order pages. */
export type OrderKind = 'custom' | 'bulk';

export interface OrderIdea {
  kind: OrderKind;
  name: string;
  /** Custom: the kind of piece. Bulk: who is ordering or the occasion. */
  about: string;
  idea: string;
  quantity: string;
  size: string;
  colours: string;
  /** Names, dates or words to put on the piece. */
  words: string;
  /** `2027-01-31`, as a date field gives it. */
  neededBy: string;
  place: string;
  /** The customer has photos to add. A website cannot attach them, so they are sent in the chat. */
  photos: boolean;
}

/** `2027-01-31` as "31 January 2027". Anything else is left out. */
function readableDate(value: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

/** Only what was filled in is written. Asterisks make WhatsApp show a word in bold. */
export function orderMessage(order: OrderIdea): string {
  const custom = order.kind === 'custom';
  const lines: [string, string][] = [
    [custom ? 'What to make' : 'Order for', order.about],
    ['Quantity', order.quantity],
    ['Size', order.size],
    ['Colours', order.colours],
    ['Names or words', order.words],
    ['Needed by', readableDate(order.neededBy)],
    ['Deliver to', order.place],
  ];
  return [
    `Hi Not a Thread, I am ${order.name.trim()}. I would like to place a ${order.kind} order.`,
    '',
    ...lines.filter(([, value]) => value.trim()).map(([label, value]) => `*${label}:* ${value.trim()}`),
    '',
    '*My idea:*',
    order.idea.trim(),
    ...(order.photos ? ['', 'I am sending my photos next.'] : []),
  ].join('\n');
}
