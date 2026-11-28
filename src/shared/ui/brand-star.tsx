/** The four-point star of the brand lockup. Takes the current text colour. */
export function BrandStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 90" aria-hidden="true" focusable="false" className={className}>
      <path
        fill="currentColor"
        d="M42 0C43 27 45 38 52 42C59 44 70 44.6 84 45C70 45.4 59 46 52 48C45 52 43 63 42 90C41 63 39 52 32 48C25 46 14 45.4 0 45C14 44.6 25 44 32 42C39 38 41 27 42 0Z"
      />
      <path stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.8" d="M29 32L55 58M55 32L29 58" />
    </svg>
  );
}
