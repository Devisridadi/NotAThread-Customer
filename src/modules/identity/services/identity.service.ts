import { apiPaths } from '@nat/contracts/auth';
import type { Address, FileRef, User } from '@nat/contracts/entities';
import { readAsCustomer, requireUser } from '@/shared/lib/current-customer';

/*
 * The signed-in customer, from the API. Server components only.
 * The SAMPLE person and addresses below (not real) are shown only when the local skip-sign-in switch
 * is on and nobody is signed in.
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
    countryCode: 'IN',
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

/** The signed-in customer. A signed-out visitor is sent to the sign-in page. */
export async function getCurrentUser(): Promise<User> {
  return requireUser(USER);
}

export async function getAddresses(): Promise<Address[]> {
  return readAsCustomer(apiPaths.me.addresses, ADDRESSES);
}

export async function getAuthPanel(): Promise<AuthPanelContent> {
  return AUTH_PANEL;
}
