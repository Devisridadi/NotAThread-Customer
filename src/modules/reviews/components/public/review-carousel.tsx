'use client';

import type { FeaturedReview } from '@nat/contracts/content/landing';
import { Star } from 'lucide-react';
import Image from 'next/image';
import { isCutout } from '@/shared/lib/photos';
import { CircularGallery } from '@/shared/ui/circular-gallery';
import { GLASS_PANEL, SERIF } from '@/shared/ui/theme';

function Card({ review, front }: { review: FeaturedReview; front: boolean }) {
  const { image } = review;
  return (
    <figure
      className={`@container relative flex h-full flex-col overflow-hidden ${GLASS_PANEL} transition-shadow duration-500 ${
        front ? 'shadow-[0_0_60px_-12px_var(--thread)]' : ''
      }`}
    >
      {/* The picture takes the room the quote leaves, so the words are shown in full. */}
      <div className="relative min-h-16 flex-1 overflow-hidden bg-[radial-gradient(circle_at_50%_60%,color-mix(in_srgb,var(--color-hero-lavender)_35%,transparent),transparent_70%)]">
        {image &&
          (isCutout(image) ? (
            <Image src={image.url} alt={image.alt ?? ''} fill sizes="300px" draggable={false} className="object-contain p-5 drop-shadow-[0_10px_18px_rgb(0_0_0/0.45)]" />
          ) : (
            <Image src={image.url} alt={image.alt ?? ''} fill sizes="300px" draggable={false} className="object-cover" />
          ))}
      </div>
      <div className="flex shrink-0 flex-col gap-2 p-4 sm:p-5">
        <span role="img" aria-label={`${review.rating} out of 5 stars`} className="flex gap-1 text-hero-peach">
          {Array.from({ length: review.rating }, (_, i) => (
            <Star key={i} aria-hidden="true" className="size-4 fill-current" />
          ))}
        </span>
        {/* Only a very long review is shortened, with an ellipsis. */}
        <blockquote className={`${SERIF} line-clamp-7 text-[clamp(0.9rem,6.4cqw,1.2rem)] italic leading-snug text-hero-sand`}>
          “{review.body}”
        </blockquote>
        <figcaption className="text-xs">
          <strong className="block font-semibold text-hero-sand">{review.userDisplayName}</strong>
          <span className="text-hero-sand/75">{review.productName}</span>
        </figcaption>
      </div>
    </figure>
  );
}

export function ReviewCarousel({ reviews }: { reviews: FeaturedReview[] }) {
  return (
    <CircularGallery
      items={reviews}
      getKey={(review) => review.id}
      label="Customer reviews"
      className="min-h-0 flex-1"
      renderItem={(review, _i, front) => <Card review={review} front={front} />}
    />
  );
}
