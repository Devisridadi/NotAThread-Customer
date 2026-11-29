'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { NavLink } from './nav-links';

/** A menu button in the header navigation. Closes on Escape, outside click and selection. */
interface NavDropdownProps {
  label: string;
  links: NavLink[];
  /** Replaces the button's hover look. */
  className?: string;
  /** Marks the button as the current part of the page. */
  current?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function NavDropdown({ label, links, className = 'min-h-11 hover:text-brand-hover', current = false, onOpenChange }: NavDropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => onOpenChange?.(open), [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onOutside);
    window.addEventListener('focusin', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('focusin', onOutside);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls="nav-dropdown"
        aria-current={current ? 'location' : undefined}
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex items-center gap-1.5 ${className}`}
      >
        {label}
        <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <ul
        id="nav-dropdown"
        hidden={!open}
        className="absolute left-1/2 top-full mt-2 w-56 -translate-x-1/2 rounded-2xl border border-border bg-bg py-2 text-text shadow-xl"
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center px-5 hover:bg-surface-muted"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
