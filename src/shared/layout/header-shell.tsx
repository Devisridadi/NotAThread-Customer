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
        className={`inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${onLanding ? 'fixed' : 'sticky'} ${TONES[tone]}`}
      >
        {onLanding ? landing : page}
      </header>
    </>
  );
}
