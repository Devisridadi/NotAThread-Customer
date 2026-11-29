import Image from 'next/image';
import { BrandStar } from '@/shared/ui/brand-star';

/** Where the twinkling stars sit, with their delay in seconds. */
const STARS = [
  { place: 'left-[7%] top-[18%] size-4', delay: 0 },
  { place: 'left-[34%] top-[7%] size-3', delay: 1.1 },
  { place: 'left-[49%] top-[82%] size-3.5', delay: 0.5 },
  { place: 'right-[9%] top-[13%] size-5', delay: 1.7 },
  { place: 'right-[4%] top-[64%] size-3', delay: 2.3 },
];

/** The sky behind the sign-in pages: the landing hero's galaxy and planet, held still behind the page. */
export function AuthSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 transform-gpu overflow-hidden bg-hero-black">
      <Image src="/images/hero/galaxy-nebula-hd.jpg" alt="" fill sizes="100vw" loading="eager" className="object-cover" />
      {/* Darkens the picture behind the form so the text stays readable. */}
      <div className="absolute inset-0 bg-hero-black/55 lg:bg-transparent lg:bg-gradient-to-r lg:from-hero-black/25 lg:to-hero-black/70" />
      <Image
        src="/images/hero/scenery-hd/horizon.webp"
        alt=""
        width={2100}
        height={932}
        sizes="(min-width: 1024px) 52vw, 170vw"
        loading="eager"
        className="absolute -bottom-[8vw] left-0 h-auto w-[170%] max-w-none opacity-85 lg:-bottom-[15vw] lg:w-[52%]"
      />
      {STARS.map((star) => (
        <span key={star.place} className={`nat-auth-twinkle absolute text-hero-sand ${star.place}`} style={{ animationDelay: `${star.delay}s` }}>
          <BrandStar className="size-full" />
        </span>
      ))}
    </div>
  );
}
