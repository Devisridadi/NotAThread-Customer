'use client';

import { Star } from 'lucide-react';
import { useState } from 'react';

const RATINGS = [1, 2, 3, 4, 5] as const;

/** A one-to-five star rating built from radio buttons, so arrow keys work. */
export function RatingInput({ initial = 0 }: { initial?: number }) {
  const [rating, setRating] = useState(initial);

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Your rating</legend>
      <div className="flex flex-wrap items-center gap-x-4">
        <div className="flex">
          {RATINGS.map((value) => (
            <label
              key={value}
              className="flex size-12 cursor-pointer items-center justify-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-focus-ring"
            >
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                required
                className="sr-only"
              />
              <Star
                aria-hidden="true"
                className={`size-8 ${value <= rating ? 'fill-accent text-accent' : 'text-text-muted'}`}
              />
              <span className="sr-only">{value} out of 5 stars</span>
            </label>
          ))}
        </div>
        <p aria-hidden="true" className="text-sm text-text-muted">
          {rating ? `${rating} out of 5` : 'Choose a rating'}
        </p>
      </div>
    </fieldset>
  );
}
