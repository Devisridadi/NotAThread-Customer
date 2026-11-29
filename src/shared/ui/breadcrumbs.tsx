import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

/** The way back through the levels above a page. The page itself is not listed. */
export function Breadcrumbs({ items }: { items: { label: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-2">
      <ol className="flex flex-wrap items-center gap-x-1.5 text-sm font-semibold text-brand">
        {items.map((item, index) => (
          <li key={item.href} className="flex items-center gap-1.5">
            {index > 0 && <ChevronRight aria-hidden="true" className="size-4 text-text-muted" />}
            <Link href={item.href} className="inline-flex min-h-11 min-w-11 items-center hover:underline">
              {item.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
