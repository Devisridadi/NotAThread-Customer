'use client';

import { useEffect } from 'react';

/**
 * Takes an address such as /#reviews to its section. The browser tries this before the section
 * has appeared (the page is shown after its scripts run), so it is repeated once the page is ready.
 */
export function HashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    // A visitor who has already scrolled down is left where they are.
    if (!id || window.scrollY > 0) return;
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return null;
}
