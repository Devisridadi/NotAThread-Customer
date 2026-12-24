'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

interface Connection {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * Once the page has loaded, fetches the pictures further down, so they are there before the visitor
 * scrolls to them. Skipped for visitors who save data or have a very slow connection.
 */
export function PicturePreloader() {
  const pathname = usePathname();

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    if (connection?.saveData || /2g/.test(connection?.effectiveType ?? '')) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const fetchRest = () => {
      // A short pause leaves the connection to whatever is on screen.
      timer = setTimeout(() => {
        for (const picture of document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) picture.loading = 'eager';
      }, 600);
    };
    if (document.readyState === 'complete') fetchRest();
    else window.addEventListener('load', fetchRest, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', fetchRest);
    };
  }, [pathname]);

  return null;
}
