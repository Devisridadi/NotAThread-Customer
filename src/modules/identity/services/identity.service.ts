import type { Address, FileRef, User } from '@nat/contracts/entities';

/*
 * SAMPLE DATA (not a real person or address). Replace the bodies with calls to
 * GET /me and GET /me/addresses once the API exists.
 */

const USER: User = {
  id: 'sample-user',
  role: 'customer',
  name: 'Sample Customer',
  email: 'sample.customer@example.com',
  mobileE164: '+910000000000',
  hasPassword: true,
  hasGoogle: false,
  status: 'active',
  createdAt: '2026-11-01T00:00:00Z',
};

function address(id: string, label: string, line1: string, city: string, isDefault: boolean): Address {
  return {
    id,
    label,
    recipientName: 'Sample Customer',
    phoneE164: '+910000000000',
    line1,
    line2: 'Sample Street',
    landmark: null,
    city,
    state: 'Andhra Pradesh',
    pinCode: '000000',
    isDefault,
  };
}

const ADDRESSES: Address[] = [
  address('sample-address-1', 'Home (sample)', 'Flat 1, Sample Apartments', 'Visakhapatnam', true),
  address('sample-address-2', 'Work (sample)', 'Office 2, Sample Towers', 'Anakapalli', false),
  address('sample-address-3', 'Family (sample)', 'House 3, Sample Colony', 'Sample City', false),
];

export interface AuthPanelContent {
  title: string;
  points: string[];
  /** Decorative cut-outs shown around the logo. */
  pieces: FileRef[];
}

/** One of the tufted pieces that orbit the landing hero. Files live in public/images/hero/orbit. */
function orbitPiece(name: string, width: number, height: number): FileRef {
  return { id: `orbit-${name}`, url: `/images/hero/orbit/${name}.webp`, mimeType: 'image/webp', width, height, alt: '' };
}

/** The pictures and text beside the sign-in forms. */
const AUTH_PANEL: AuthPanelContent = {
  title: 'Not Just a Thread, It’s Your Story.',
  points: ['Follow your orders and custom requests', 'Save the pieces you love', 'Keep your delivery addresses ready'],
  pieces: [
    orbitPiece('violet-bloom', 591, 474),
    orbitPiece('ruby-bloom', 684, 450),
    orbitPiece('portrait-tile', 666, 573),
    orbitPiece('wave-rug', 660, 423),
  ],
};

export async function getCurrentUser(): Promise<User> {
  return USER;
}

export async function getAddresses(): Promise<Address[]> {
  return ADDRESSES;
}

export async function getAuthPanel(): Promise<AuthPanelContent> {
  return AUTH_PANEL;
}
