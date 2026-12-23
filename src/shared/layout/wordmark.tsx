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
  /** Where the logo leads. The customer pages keep it inside the signed-in area. */
  href?: string;
}

/** Brand logo linking home. */
export function Wordmark({ className = 'h-12', sizes = '5.5rem', eager = false, href = routes.landing() }: WordmarkProps) {
  return (
    <Link href={href} className="inline-flex min-h-11 shrink-0 items-center">
      <Image
        src="/images/brand/logo-v2.png"
        alt={siteConfig.name}
        width={192}
        height={136}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        className={`w-auto ${className}`}
      />
    </Link>
  );
}
