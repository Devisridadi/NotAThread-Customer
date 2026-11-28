interface FilterTabsProps<Key extends string> {
  /** Names the group for screen readers. */
  label: string;
  options: readonly { key: Key; label: string }[];
  value: Key;
  onChange: (key: Key) => void;
}

/** Buttons that narrow a list. Use inside a client component. */
export function FilterTabs<Key extends string>({ label, options, value, onChange }: FilterTabsProps<Key>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={value === option.key}
          onClick={() => onChange(option.key)}
          className={`min-h-11 rounded-full px-5 text-sm font-semibold ${
            value === option.key ? 'bg-brand text-brand-contrast' : 'border border-border bg-surface hover:border-brand'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
