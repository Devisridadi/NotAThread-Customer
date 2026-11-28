import type { CustomOrder, FileRef, IsoDateTime, QuotationVersion, Uuid } from '@nat/contracts/entities';
import type { CustomOrderStatus, QuotationStatus, Role } from '@nat/contracts/enums';
import { cutout, photo } from '@/shared/lib/photos';

/*
 * SAMPLE DATA (requests, messages and amounts are placeholders). Replace the bodies with calls to
 * GET /custom-orders and GET /custom-orders/:ref once the API exists.
 */

/** A customer-visible message. Move to the contracts when the API is built. */
export interface RequestMessage {
  id: Uuid;
  authorRole: Role;
  body: string;
  attachments: FileRef[];
  createdAt: IsoDateTime;
}

export interface CustomRequestDetail {
  request: CustomOrder;
  /** Sent versions, newest first. Drafts are never returned to customers. */
  quotations: QuotationVersion[];
  messages: RequestMessage[];
}

function quotation(
  ref: string,
  version: number,
  status: QuotationStatus,
  amountRupees: number,
  discountRupees: number,
  sentAt: IsoDateTime,
  validUntil: IsoDateTime,
  respondedAt: IsoDateTime | null = null,
): QuotationVersion {
  return {
    id: `quotation-${ref}-${version}`,
    customOrderId: `request-${ref}`,
    version,
    status,
    amountPaise: amountRupees * 100,
    discountPaise: discountRupees * 100,
    description: `Sample quotation, version ${version}: materials, tufting and finishing.`,
    customerNote: null,
    validUntil,
    sentAt,
    respondedAt,
  };
}

type RequestSeed = Pick<CustomOrder, 'kind' | 'status' | 'description' | 'quantity' | 'createdAt'> & Partial<CustomOrder>;

function detail(
  ref: string,
  seed: RequestSeed,
  quotations: QuotationVersion[] = [],
  messages: RequestMessage[] = [],
): CustomRequestDetail {
  return {
    request: {
      id: `request-${ref}`,
      ref,
      userId: 'sample-user',
      productRefId: null,
      collectionId: null,
      requestedSize: null,
      preferredColours: null,
      designPreferences: null,
      namesOrMessages: null,
      neededByDate: null,
      attachments: [],
      latestQuotation: quotations[0] ?? null,
      orderId: null,
      ...seed,
    },
    quotations,
    messages,
  };
}

function message(
  id: string,
  authorRole: Role,
  body: string,
  createdAt: IsoDateTime,
  attachments: FileRef[] = [],
): RequestMessage {
  return { id, authorRole, body, attachments, createdAt };
}

const status = (value: CustomOrderStatus) => value;

/** Newest first. */
const REQUESTS: CustomRequestDetail[] = [
  detail('NAT-CUS-000048', {
    kind: 'custom',
    status: status('submitted'),
    description: 'Sample request: a name rug for a child’s room.',
    quantity: 1,
    collectionId: 'col-custom-rugs',
    requestedSize: '3 ft x 2 ft',
    preferredColours: 'Lavender and cream',
    namesOrMessages: 'Sample name',
    createdAt: '2026-11-28T04:20:00Z',
  }),
  detail(
    'NAT-CUS-000045',
    {
      kind: 'custom',
      status: status('quoted'),
      description: 'Sample request: a tufted portrait of our dog on a plum background.',
      quantity: 1,
      collectionId: 'col-pet-portraits',
      requestedSize: '2 ft x 2 ft',
      preferredColours: 'Plum background',
      neededByDate: '2026-12-20',
      attachments: [photo('detail-pet', 1000, 1100, 'Reference photo of a dog')],
      createdAt: '2026-11-22T07:00:00Z',
    },
    [
      quotation('NAT-CUS-000045', 2, 'sent', 5500, 0, '2026-11-27T10:00:00Z', '2026-12-05T18:29:00Z'),
      quotation('NAT-CUS-000045', 1, 'superseded', 6000, 0, '2026-11-24T10:00:00Z', '2026-12-01T18:29:00Z'),
    ],
    [
      message('m1', 'admin', 'Sample message: would a smaller size work for you?', '2026-11-24T10:05:00Z'),
      message('m2', 'customer', 'Sample reply: yes, 2 ft x 2 ft is fine.', '2026-11-25T06:30:00Z', [
        cutout('frame-bow-mirror', 'Colour example attached to the message'),
      ]),
      message('m3', 'admin', 'Sample message: I have sent an updated quotation.', '2026-11-27T10:02:00Z'),
    ],
  ),
  detail(
    'NAT-CUS-000041',
    {
      kind: 'bulk',
      status: status('accepted'),
      description: 'Sample bulk request: small gift mats for a family event.',
      quantity: 20,
      collectionId: 'col-mini-crafts',
      neededByDate: '2026-12-15',
      orderId: 'order-NAT-CUS-000041',
      createdAt: '2026-11-08T09:00:00Z',
    },
    [
      quotation(
        'NAT-CUS-000041', 1, 'accepted', 18000, 1000,
        '2026-11-10T09:00:00Z', '2026-11-17T18:29:00Z', '2026-11-12T05:00:00Z',
      ),
    ],
  ),
  detail(
    'NAT-CUS-000037',
    {
      kind: 'custom',
      status: status('expired'),
      description: 'Sample request: a couple line portrait for an anniversary.',
      quantity: 1,
      collectionId: 'col-custom-frames',
      createdAt: '2026-10-18T11:00:00Z',
    },
    [quotation('NAT-CUS-000037', 1, 'expired', 4800, 0, '2026-10-20T11:00:00Z', '2026-10-27T18:29:00Z')],
  ),
  detail(
    'NAT-CUS-000033',
    {
      kind: 'custom',
      status: status('rejected'),
      description: 'Sample request: a round rug in two colours.',
      quantity: 1,
      collectionId: 'col-custom-rugs',
      createdAt: '2026-10-05T09:00:00Z',
    },
    [
      quotation(
        'NAT-CUS-000033', 1, 'rejected', 7200, 0,
        '2026-10-07T09:00:00Z', '2026-10-14T18:29:00Z', '2026-10-08T05:00:00Z',
      ),
    ],
  ),
  detail('NAT-CUS-000030', {
    kind: 'bulk',
    status: status('withdrawn'),
    description: 'Sample bulk request: small keepsakes for an event.',
    quantity: 12,
    createdAt: '2026-09-20T09:00:00Z',
  }),
  detail(
    'NAT-CUS-000029',
    {
      kind: 'custom',
      status: status('accepted'),
      description: 'Sample request: a name mat, now delivered.',
      quantity: 1,
      collectionId: 'col-custom-rugs',
      orderId: 'order-NAT-CUS-000029',
      createdAt: '2026-09-04T09:00:00Z',
    },
    [
      quotation(
        'NAT-CUS-000029', 1, 'accepted', 4500, 0,
        '2026-09-06T09:00:00Z', '2026-09-13T18:29:00Z', '2026-09-08T05:00:00Z',
      ),
    ],
  ),
];

/** How a request proceeds, shown beside the request forms. */
const STEPS = [
  { title: 'Share your idea', body: 'Describe what you want and add reference photos.' },
  { title: 'Get a quotation', body: 'We review your request and send you a price to accept or reject.' },
  { title: 'We make it by hand', body: 'Your piece is tufted, finished and quality checked.' },
  { title: 'Delivered to you', body: 'Follow each stage from your account until it arrives.' },
];

export async function getRequestSteps() {
  return STEPS;
}

export async function getCustomRequests(): Promise<CustomOrder[]> {
  return REQUESTS.map((entry) => entry.request);
}

export async function getCustomRequest(ref: string): Promise<CustomRequestDetail | null> {
  return REQUESTS.find((entry) => entry.request.ref === ref) ?? null;
}
