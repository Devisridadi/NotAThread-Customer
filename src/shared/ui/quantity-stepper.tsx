import { Minus, Plus } from 'lucide-react';

/** The API accepts 1 to 99 of one item. */
const MIN = 1;
const MAX = 99;

const BUTTON =
  'flex size-11 items-center justify-center rounded-full text-brand hover:bg-surface-muted aria-disabled:cursor-not-allowed aria-disabled:opacity-40';

interface QuantityStepperProps {
  /** Names the item for screen readers. */
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
}

export function QuantityStepper({ name, quantity, onChange }: QuantityStepperProps) {
  // `aria-disabled` keeps keyboard focus on a button that has reached its limit.
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex items-center rounded-full border border-border">
      <button
        type="button"
        aria-label={`One less ${name}`}
        aria-disabled={quantity <= MIN}
        onClick={() => quantity > MIN && onChange(quantity - 1)}
        className={BUTTON}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <output aria-live="polite" className="min-w-8 text-center font-semibold">
        {quantity}
      </output>
      <button
        type="button"
        aria-label={`One more ${name}`}
        aria-disabled={quantity >= MAX}
        onClick={() => quantity < MAX && onChange(quantity + 1)}
        className={BUTTON}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
