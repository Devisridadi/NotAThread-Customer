'use client';

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';

/** How closely the page follows the mouse wheel, 0 to 1. Lower glides longer. */
const GLIDE = 0.085;
/** Seconds taken to travel to a section chosen from a link. */
const TRAVEL = 1.4;
/** Starts gently, hurries through the middle and settles gently. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** The address a plain left click would open in this tab, if the click is on a link. */
function clickedAddress(event: MouseEvent): URL | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download')) return null;
  // A bare "#..." link, such as "Skip to content", stays with the browser so focus moves with it.
  return link.getAttribute('href')?.startsWith('#') ? null : new URL(link.href);
}

/**
 * Eases mouse wheel and trackpad scrolling, and glides to a section when a link on this page points
 * to one. The page still scrolls natively, so scroll-driven animation and observers keep working.
 * Touch screens keep their own momentum, and reduced motion turns the easing off.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: GLIDE,
      // Leaving for another page drops any remaining momentum.
      stopInertiaOnNavigate: true,
      // Sideways gestures, such as along the collections rail, stay native.
      virtualScroll: ({ deltaX, deltaY }) => Math.abs(deltaY) >= Math.abs(deltaX),
    });

    // Runs before the router's own click handling, which then leaves a handled click alone.
    const onClick = (event: MouseEvent) => {
      const url = clickedAddress(event);
      const here = window.location;
      if (!url || url.origin !== here.origin || url.pathname !== here.pathname || url.search !== here.search) return;
      const section = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      if (url.hash && !section) return;
      event.preventDefault();
      if (url.href !== here.href) window.history.pushState(null, '', url);
      lenis.scrollTo(section ?? 0, { duration: TRAVEL, easing: easeInOut });
    };
    window.addEventListener('click', onClick, { capture: true });

    return () => {
      window.removeEventListener('click', onClick, { capture: true });
      lenis.destroy();
    };
  }, []);

  return null;
}
