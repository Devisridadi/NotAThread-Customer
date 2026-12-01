import type { ReactNode } from 'react';
import { Wordmark } from '@/shared/layout/wordmark';
import { BrandStar } from '@/shared/ui/brand-star';
import { PANEL_STAR, SERIF } from '@/shared/ui/theme';
import { AuthSwitch, type AuthTab } from './auth-switch';

interface AuthCardProps {
  title: string;
  description: string;
  /** Shows the Sign in / Create account switch with this side chosen. */
  tab?: AuthTab;
  /** The page to continue to after signing in, kept when switching sides. */
  next?: string | null;
  /** A wider panel, for the longer form with fields side by side. */
  wide?: boolean;
  children: ReactNode;
}

/** The glass panel of a sign-in page. Small screens show the logo above it. */
export function AuthCard({ title, description, tab, next, wide = false, children }: AuthCardProps) {
  return (
    <div className={`mx-auto w-full ${wide ? 'max-w-[35rem]' : 'max-w-[29rem]'}`}>
      <div className="mb-5 flex justify-center lg:hidden">
        <Wordmark className="h-20" sizes="9rem" eager />
      </div>
      <div className="nat-auth-panel relative rounded-2xl px-4 py-5 sm:px-8 sm:py-6">
        <BrandStar className={PANEL_STAR} />
        {tab && <AuthSwitch current={tab} next={next} />}
        <h1 className={`${SERIF} text-4xl leading-tight ${tab ? 'mt-3' : ''}`}>{title}</h1>
        <p className="mt-1 text-sm text-text-muted">{description}</p>
        {/* The query container lets a form pair its fields when the panel is wide enough. */}
        <div className="@container mt-4">{children}</div>
      </div>
    </div>
  );
}
