import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

/** Link from a detail page back to its list. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline">
      <ArrowLeft aria-hidden="true" className="size-4" />
      {label}
    </Link>
  );
}
