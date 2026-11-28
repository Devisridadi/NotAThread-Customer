'use client';

import { routes } from '@nat/contracts/routes';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

/** `top` and `over` sit on the landing hero; `page` is the normal light header. */
type Tone = 'top' | 'over' | 'page';

const TONES: Record<Tone, string> = {
  top: 'header-over-hero on-dark border-transparent bg-origin-border bg-gradient-to-b from-hero-black/85 to-transparent',
  over: 'header-over-hero on-dark border-border bg-bg/80 backdrop-blur',
  page: 'border-border bg-bg/95 backdrop-blur',
};

export function HeaderShell({ children }: { children: ReactNode }) {
  const landing = usePathname() === routes.landing();
  const [scrolled, setScrolled] = useState<Tone>('top');

  useEffect(() => {
    if (!landing) return;
    const update = () => {
      const hero = document.querySelector('[data-hero]');
      // Turn light once the next section, which overlaps the hero, nearly reaches the header.
      const past = !hero || hero.getBoundingClientRect().bottom <= 120;
      setScrolled(past ? 'page' : window.scrollY > 8 ? 'over' : 'top');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [landing]);

  const tone = landing ? scrolled : 'page';

  return (
    <header
      className={`inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${landing ? 'fixed' : 'sticky'} ${TONES[tone]}`}
    >
      {children}
    </header>
  );
}
