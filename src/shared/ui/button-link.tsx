import Link from 'next/link';
import type { ReactNode } from 'react';

const VARIANTS = {
  primary: 'bg-brand text-brand-contrast hover:bg-brand-hover',
  outline: 'border border-brand text-brand hover:bg-brand hover:text-brand-contrast',
  gold: 'bg-gold text-night hover:brightness-105',  'outline-light': 'border border-lavender/50 text-text-inverse hover:border-gold hover:text-gold',
} as const;

interface ButtonLinkProps {
  href: string;
  variant?: keyof typeof VARIANTS;
  children: ReactNode;
}

export function ButtonLink({ href, variant = 'primary', children }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition ${VARIANTS[variant]}`}
    >
      {children}
    </Link>
  );
}
