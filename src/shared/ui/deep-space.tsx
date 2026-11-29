import { SPACE_TOP } from './theme';

/**
 * The sky under the landing hero: one tall galaxy picture that repeats down the page and scrolls
 * with it. Its top and bottom edges mirror each other, so the repeats do not show.
 *
 * The parent must be `relative isolate`; the layer starts where the hero ends, and the hero fades
 * into `SPACE_TOP`, so the join does not show.
 */
const SKY = {
  backgroundColor: '#0c0710',
  backgroundImage: "url('/images/galaxy-below-bg.webp')",
  backgroundRepeat: 'repeat-y',
  backgroundPosition: 'top center',
  // Never narrower than 900px, so small screens see the clouds at a natural size.
  backgroundSize: 'max(100%, 900px) auto',
};

export function DeepSpace({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden ${className}`} style={SKY}>
      {/* Blends the hero's bottom colour into the picture. */}
      <div className="absolute inset-x-0 top-0 h-[200px]" style={{ backgroundImage: `linear-gradient(to bottom, ${SPACE_TOP}, transparent)` }} />
    </div>
  );
}
