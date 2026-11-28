import { Check } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { isCutout } from '@/shared/lib/photos';
import type { AuthPanelContent } from '../../services/identity.service';

interface AuthCardProps {
  title: string;
  description: string;
  panel: AuthPanelContent;
  children: ReactNode;
}

/** Layout of the sign-in pages: a split screen on large screens, the form alone on small ones. */
export function AuthCard({ title, description, panel, children }: AuthCardProps) {
  return (
    <div className="grid flex-1 grid-cols-[minmax(0,1fr)] bg-surface lg:grid-cols-2">
      {/* The picture stays the height of the screen while a long form scrolls beside it. */}
      <div className="relative hidden flex-col justify-end overflow-hidden bg-night-plum p-10 text-text-inverse lg:sticky lg:top-[calc(4rem+1px)] lg:flex lg:h-[calc(100dvh-4rem-1px)] lg:self-start 2xl:p-16">
        <div className="absolute inset-0">
          <Image
            src={panel.image.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 1px"
            loading="eager"
            // A cut-out sits whole in the room above the text.
            className={isCutout(panel.image) ? 'object-contain px-[12%] pb-[45%] pt-[8%]' : 'object-cover'}
          />
        </div>
        {/* Keeps the text readable over a photograph. A cut-out sits clear of the text. */}
        {!isCutout(panel.image) && (
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-night/5" />
        )}
        <div className="relative max-w-xl">
          <p className="font-display text-4xl font-semibold text-gold 2xl:text-5xl">{panel.title}</p>
          <ul className="mt-5 space-y-3 text-sm 2xl:text-base">
            {panel.points.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-4xl font-semibold text-brand">{title}</h1>
          <p className="mt-2 text-text-muted">{description}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
