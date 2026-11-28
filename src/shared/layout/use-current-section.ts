'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LANDING_SECTION_KEYS, type NavKey } from './nav-links';

/**
 * The header item for the part of the landing page being read, and a way to choose one on click.
 * A clicked item stays marked while the page scrolls to it, so the mark does not run through the
 * items in between. No scroll listener: an observer watches a thin line across the screen.
 */
export function useCurrentSection(): [NavKey, (key: NavKey) => void] {
  const [current, setCurrent] = useState<NavKey>('home');
  const readingRef = useRef<NavKey>('home');
  const heldRef = useRef(false);
  const timerRef = useRef(0);

  /** Hands the mark back to the section under the reading line. */
  const release = useCallback((delayMs: number) => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      heldRef.current = false;
      setCurrent(readingRef.current);
    }, delayMs);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = entry.isIntersecting ? LANDING_SECTION_KEYS[entry.target.id || 'hero'] : undefined;
          if (!key) continue;
          readingRef.current = key;
          if (!heldRef.current) setCurrent(key);
        }
      },
      // The reading line sits 40% of the way down the screen.
      { rootMargin: '-40% 0px -59% 0px' },
    );
    document.querySelectorAll('main section').forEach((section) => observer.observe(section));

    // The jump has ended, or the visitor has taken over the scrolling.
    const settle = () => heldRef.current && release(120);
    const takeOver = () => heldRef.current && release(0);
    window.addEventListener('scrollend', settle);
    window.addEventListener('wheel', takeOver, { passive: true });
    window.addEventListener('touchstart', takeOver, { passive: true });
    return () => {
      observer.disconnect();
      window.clearTimeout(timerRef.current);
      window.removeEventListener('scrollend', settle);
      window.removeEventListener('wheel', takeOver);
      window.removeEventListener('touchstart', takeOver);
    };
  }, [release]);

  const choose = useCallback(
    (key: NavKey) => {
      heldRef.current = true;
      setCurrent(key);
      // For browsers without `scrollend`, and for clicks that do not scroll at all.
      release(1500);
    },
    [release],
  );

  return [current, choose];
}
