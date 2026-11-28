'use client';

import { routes } from '@nat/contracts/routes';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

/** `top` and `over` sit on the landing hero; `page` is the normal light header. */
type Tone = 'top' | 'over' | 'page';

const TONES: Record<Tone, string> = {
  top: 'header-over-hero on-dark border-transparent',
  over: 'header-over-hero on-dark border-border bg-bg/80 backdrop-blur',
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

  useEffect(() => {
    if (!onLanding) return;
    const update = () => {
      const hero = document.querySelector('[data-hero]');
      // Turn light as the section below the hero reaches the header.
      const past = !hero || hero.getBoundingClientRect().bottom <= 88;
      setScrolled(past ? 'page' : window.scrollY > 8 ? 'over' : 'top');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [onLanding]);

  const tone = onLanding ? scrolled : 'page';

  return (
    <header
      className={`inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${onLanding ? 'fixed' : 'sticky'} ${TONES[tone]}`}
    >
      {onLanding ? landing : page}
    </header>
  );
}
