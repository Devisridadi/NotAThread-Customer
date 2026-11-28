'use client';

import { useEffect, useRef, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

export function Reveal({ children, delayMs = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The observer's first report says where the box is, so the page is never laid out early to
    // measure it. That matters for the sections the browser has not drawn yet.
    let first = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!first) node.dataset.reveal = 'shown';
          observer.disconnect();
        } else if (first) {
          node.dataset.reveal = 'hidden';
        }
        first = false;
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      delete node.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={className} style={{ transitionDelay: `${delayMs}ms` }}>
      {children}
    </div>
  );
}
