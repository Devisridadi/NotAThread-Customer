const TONES = [
  'from-sand to-lavender',
  'from-lavender to-brand-hover',
  'from-brand-hover to-night-plum',
  'from-surface-muted to-accent',
  'from-night-plum to-orchid',
] as const;

/** Stand-in until real product photography is uploaded. Decorative only. */
export function PlaceholderArt({ tone = 0, className = '' }: { tone?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={`overflow-hidden bg-gradient-to-br ${TONES[tone % TONES.length]} ${className}`}>
      <div className="relative size-full">
        <div className="absolute -right-1/4 -top-1/4 aspect-square w-3/4 rounded-full border-[14px] border-dashed border-surface/25" />
        <div className="absolute -bottom-1/3 -left-1/4 aspect-square w-4/5 rounded-full border-[10px] border-dotted border-surface/30" />
      </div>
    </div>
  );
}
