import type { ProcessStep } from '@nat/contracts/content/landing';
import { routes } from '@nat/contracts/routes';
import { ButtonLink } from '@/shared/ui/button-link';
import { Reveal } from '@/shared/ui/reveal';
import { Section } from '@/shared/ui/section';

export function ProcessSection({ steps }: { steps: ProcessStep[] }) {
  return (
    <Section
      id="custom-process"
      eyebrow="Custom and bulk orders"
      title="How a custom piece works"
      action={
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={routes.customOrders.new()}>Start a custom request</ButtonLink>
          <ButtonLink href={routes.customOrders.newBulk()} variant="outline">
            Bulk enquiry
          </ButtonLink>
        </div>
      }
    >
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title}>
            <Reveal delayMs={index * 80} className="h-full">
              <div className="h-full rounded-3xl border border-border bg-surface p-6">
                <p aria-hidden="true" className="font-display text-4xl font-bold text-accent">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-brand">{step.title}</h3>
                <p className="mt-2 text-sm text-text-muted">{step.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
