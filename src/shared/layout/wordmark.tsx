import { routes } from '@nat/contracts/routes';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/shared/lib/site-config';

interface WordmarkProps {
  /** Sets the logo height. */
  className?: string;
  /** Rendered width, matching the height above. */
  sizes?: string;
  /** For a logo that is on screen at first paint. */
  eager?: boolean;
}

/** Brand logo linking home. */
export function Wordmark({ className = 'h-12', sizes = '5.5rem', eager = false }: WordmarkProps) {
  return (
    <Link href={routes.landing()} className="inline-flex min-h-11 shrink-0 items-center">
      <Image
        src="/images/brand/logo.png"
        alt={siteConfig.name}
        width={192}
        height={108}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        className={`w-auto ${className}`}
      />
    </Link>
  );
}
