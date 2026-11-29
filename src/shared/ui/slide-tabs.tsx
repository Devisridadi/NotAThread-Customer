'use client';

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export interface SlideTab {
  id: string;
  /** A link or button; it should fill its tab and take the current text colour. */
  content: ReactNode;
}

interface SlideTabsProps {
  tabs: SlideTab[];
  /** The tab the pill rests on. */
  selected: number;
  className?: string;
}

/*
 * A row of tabs in a rounded track, with a pill that slides under whichever tab the pointer is
 * over and settles back on the selected one. Tab text turns dark over the pill. Only `translate`
 * and `width` change, eased with a slight overshoot; reduced motion turns the movement off.
 */
export function SlideTabs({ tabs, selected, className = '' }: SlideTabsProps) {
  const itemsRef = useRef<(HTMLLIElement | null)[]>([]);
  const [pointed, setPointed] = useState<number | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, shown: false });
  const target = pointed ?? selected;

  const place = useCallback((index: number) => {
    const item = itemsRef.current[index];
    if (item) setPill({ left: item.offsetLeft, width: item.offsetWidth, shown: true });
  }, []);

  useLayoutEffect(() => {
    place(target);
    // Fonts arriving or the window resizing change the tabs' widths.
    const list = itemsRef.current[0]?.parentElement;
    if (!list) return;
    const observer = new ResizeObserver(() => place(target));
    observer.observe(list);
    return () => observer.disconnect();
  }, [target, place]);

  return (
    <ul
      onMouseLeave={() => setPointed(null)}
      className={`relative flex items-center rounded-full border border-hero-lavender/30 bg-[color-mix(in_srgb,var(--color-hero-plum)_45%,transparent)] p-1 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-hero-sand)_10%,transparent),0_8px_24px_-14px_var(--thread)] ${className}`}
    >
      <li
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-1 bottom-1 rounded-full bg-[linear-gradient(135deg,var(--color-hero-sand),var(--color-hero-peach))] shadow-[0_0_18px_-2px_color-mix(in_srgb,var(--color-hero-peach)_70%,transparent)] transition-[translate,width,opacity] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)]"
        style={{ translate: `${pill.left}px 0`, width: pill.width, opacity: pill.shown ? 1 : 0 }}
      />
      {tabs.map((tab, index) => (
        <li
          key={tab.id}
          ref={(item) => {
            itemsRef.current[index] = item;
          }}
          onMouseEnter={() => setPointed(index)}
          onFocus={() => setPointed(index)}
          onBlur={() => setPointed(null)}
          className={`relative z-10 transition-colors duration-300 ${index === target ? 'text-hero-black' : 'text-hero-sand hover:text-hero-sand'}`}
        >
          {tab.content}
        </li>
      ))}
    </ul>
  );
}
