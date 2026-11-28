import { Check } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { Container } from '@/shared/ui/container';
import type { AuthPanelContent } from '../../services/identity.service';

interface AuthCardProps {
  title: string;
  description: string;
  panel: AuthPanelContent;
  children: ReactNode;
}

/** Layout of the sign-in pages: the form, with a picture beside it on large screens. */
export function AuthCard({ title, description, panel, children }: AuthCardProps) {
  return (
    <Container className="py-6 sm:py-12">
      <div className="mx-auto grid max-w-xl overflow-hidden rounded-3xl border border-border bg-surface lg:max-w-5xl lg:grid-cols-2">
        <div className="relative hidden flex-col justify-end bg-night-plum p-10 text-text-inverse lg:flex">
          <Image
            src={panel.image.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 32rem, 1px"
            loading="eager"
            className="object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/80 to-night/10" />
          <div className="relative">
            <p className="font-display text-4xl font-semibold text-gold">{panel.title}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {panel.points.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="p-5 sm:p-10">
          <h1 className="text-4xl font-semibold text-brand">{title}</h1>
          <p className="mt-2 text-text-muted">{description}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </Container>
  );
}
