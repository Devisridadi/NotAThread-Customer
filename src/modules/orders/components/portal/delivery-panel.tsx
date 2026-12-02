import { formatDate } from '@/shared/lib/format';
import { Panel } from '@/shared/ui/panel';
import type { DeliveryRecord } from '../../services/orders.server';

/** What the business has recorded about the delivery. */
export function DeliveryPanel({ delivery }: { delivery: DeliveryRecord }) {
  const facts = [
    ['Delivery by', delivery.carrierName ?? (delivery.method === 'pickup' ? 'Customer pick-up' : delivery.method === 'own' ? 'Our own delivery' : null)],
    ['Expected on', delivery.expectedOn && formatDate(delivery.expectedOn)],
    ['Tracking reference', delivery.trackingRef],
    ['Sent out', delivery.dispatchedAt && formatDate(delivery.dispatchedAt)],
    ['Delivered', delivery.deliveredAt && formatDate(delivery.deliveredAt)],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <Panel title="Delivery">
      <dl className="grid gap-x-6 gap-y-3 text-sm @xs:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-text-muted">{label}</dt>
            <dd className="break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {delivery.deliveryNote && <p className="mt-4 max-w-[70ch] text-sm">{delivery.deliveryNote}</p>}
      {delivery.trackingUrl && (
        <a
          href={delivery.trackingUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4"
        >
          Track the delivery<span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </Panel>
  );
}
