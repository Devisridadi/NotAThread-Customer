export interface SummaryRow {
  label: string;
  value: string;
  /** The final amount, shown larger. */
  total?: boolean;
}

/** Label and amount pairs, for order totals. */
export function SummaryList({ rows }: { rows: SummaryRow[] }) {
  return (
    <dl className="space-y-2 text-sm">
      {rows.map((row) => (
        <div
          key={row.label}
          className={`flex items-baseline justify-between gap-4 ${
            row.total ? 'border-t border-border pt-3 text-lg font-semibold' : ''
          }`}
        >
          <dt className={row.total ? '' : 'text-text-muted'}>{row.label}</dt>
          <dd className="text-right">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
