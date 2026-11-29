'use client';

import { routes } from '@nat/contracts/routes';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** `top` and `over` belong to the landing page; `page` is the normal light header. */
type Tone = 'top' | 'over' | 'page';

const TONES: Record<Tone, string> = {
  top: 'header-over-hero border-transparent',
  // Fully solid, so nothing shows through. Not blurred: a backdrop blur makes scrolling stutter on
  // weak graphics chips. The plum tint matches the sky below.
  over:
    'header-over-hero border-border bg-[color-mix(in_srgb,var(--color-hero-plum)_28%,var(--color-hero-black))] shadow-[0_10px_30px_-18px_var(--color-hero-black)]',
  page: 'border-border bg-bg/95 backdrop-blur',
};

interface HeaderShellProps {
  /** Header content on the landing page. */
  landing: ReactNode;
  /** Header content everywhere else. */
  page: ReactNode;
}

export function HeaderShell({ landing, page }: HeaderShellProps) {
  const onLanding = usePathname() === routes.landing();
  const [scrolled, setScrolled] = useState<Tone>('top');
  const topRef = useRef<HTMLDivElement>(null);
  const [heroBrandShown, setHeroBrandShown] = useState(true);

  // While the landing hero shows its large logo, the header leaves its own out.
  useEffect(() => {
    if (!onLanding) return;
    const brand = document.querySelector('[data-hero-brand]');
    if (!brand) {
      setHeroBrandShown(false);
      return;
    }
    // The hand-over happens once most of the large logo has passed under the header.
    const observer = new IntersectionObserver(
      ([entry]) => setHeroBrandShown((entry?.intersectionRatio ?? 0) >= 0.4),
      { rootMargin: '-64px 0px 0px 0px', threshold: 0.4 },
    );
    observer.observe(brand);
    return () => observer.disconnect();
  }, [onLanding]);

  // A marker at the very top of the page. Watching it costs nothing while scrolling, unlike a
  // scroll listener that reads the position.
  useEffect(() => {
    const marker = topRef.current;
    if (!onLanding || !marker) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(entry?.isIntersecting ? 'top' : 'over'));
    observer.observe(marker);
    return () => observer.disconnect();
  }, [onLanding]);

  const tone = onLanding ? scrolled : 'page';

  return (
    <>
      {onLanding && <div ref={topRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-2 w-px" />}
      <header
        data-brand-hidden={onLanding && heroBrandShown ? '' : undefined}
        className={`inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${onLanding ? 'fixed' : 'sticky'} ${TONES[tone]}`}
      >
        {onLanding ? landing : page}
      </header>
    </>
  );
}
