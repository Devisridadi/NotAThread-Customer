'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { NavLink } from './nav-links';

interface MobileNavProps {
  links: NavLink[];
  /** The address of the current part of the page, when the header tracks it. */
  currentHref?: string;
  onSelect?: (href: string) => void;
}

export function MobileNav({ links, currentHref, onSelect }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
        className="flex size-11 items-center justify-center rounded-full text-brand"
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-border bg-bg px-5 py-3 shadow-lg"
      >
        <ul>
          {links.map((link) => (
            <li key={link.href} className={link.className}>
              <Link
                href={link.href}
                aria-current={link.href === currentHref ? 'location' : undefined}
                onClick={() => {
                  setOpen(false);
                  onSelect?.(link.href);
                }}
                className="flex min-h-12 items-center text-base underline-offset-8 aria-[current]:font-semibold aria-[current]:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
