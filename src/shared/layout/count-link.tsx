'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useHeaderCount, type HeaderCount } from '@/shared/lib/header-counts';

interface CountLinkProps {
  href: string;
  label: string;
  countKey: HeaderCount;
  initial: number;
  /** Follows the number in the spoken name, for example "unread". */
  noun: string;
  className: string;
  /** The icon. */
  children: ReactNode;
}

/** A header icon link with a number on it. */
export function CountLink({ href, label, countKey, initial, noun, className, children }: CountLinkProps) {
  const count = useHeaderCount(countKey, initial);

  return (
    <Link href={href} aria-label={count > 0 ? `${label}, ${count} ${noun}` : label} className={`relative ${className}`}>
      {children}
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-semibold text-brand-contrast"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
