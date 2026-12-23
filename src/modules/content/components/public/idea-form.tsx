'use client';

import { ArrowRight, Camera, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { orderMessage, type OrderKind } from '@/shared/lib/order-message';
import { pageForm } from '@/shared/lib/page-form';
import { whatsappLink } from '@/shared/lib/whatsapp';
import { buttonClass } from '@/shared/ui/button-link';
import { TextAreaField, TextField } from '@/shared/ui/form-field';
import { Panel } from '@/shared/ui/panel';
import { WhatsAppIcon } from '@/shared/ui/whatsapp-icon';

const COPY = {
  custom: {
    about: 'What shall we make?',
    idea: 'Tell us your idea',
    placeholder: 'For example: a portrait of my dog Bruno for our living room wall',
    words: 'Names or words on it',
  },
  bulk: {
    about: 'Who is it for?',
    idea: 'What do you need?',
    placeholder: 'For example: 50 small coasters with our initials as wedding gifts',
    words: 'Names, logo or words on them',
  },
} as const;

const OTHER = 'Something else';

interface IdeaFormProps {
  kind: OrderKind;
  /** Quick answers to the first question. */
  choices: string[];
  whatsapp: string | null;
}

/**
 * A customer's idea for a custom or bulk order. Nothing is stored: the button opens the shop's WhatsApp
 * with everything written, and photos are added there, because a website cannot attach them.
 */
export function IdeaForm({ kind, choices, whatsapp }: IdeaFormProps) {
  const copy = COPY[kind];
  const [about, setAbout] = useState('');
  const [today, setToday] = useState<string>();
  const [sent, setSent] = useState<{ link: string; photos: boolean } | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  // Read in the browser: the page is made once for everybody, so it knows neither the date nor the choice
  // tapped on the home page (`?for=`).
  useEffect(() => {
    setToday(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()));
    const asked = new URLSearchParams(window.location.search).get('for')?.trim().slice(0, 60);
    if (asked) setAbout(asked);
  }, []);

  useEffect(() => {
    if (!sent) return;
    doneRef.current?.focus({ preventScroll: true });
    doneRef.current?.scrollIntoView({ block: 'center' });
  }, [sent]);

  const options = [...new Set([...choices, ...(about ? [about] : []), OTHER])];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      {/* Kept while the next step shows, so nothing typed is lost if WhatsApp did not open. */}
      <div hidden={sent !== null}>
        <Panel title="Your idea" description="Only your name, the idea and the quantity are needed. The rest helps us give you an exact price.">
          <form
            {...pageForm((data) => {
              const value = (name: string) => String(data.get(name) ?? '').trim();
              const photos = data.get('photos') === 'yes';
              const link = whatsappLink(
                whatsapp,
                orderMessage({
                  kind,
                  name: value('name'),
                  about: about === OTHER ? '' : about,
                  idea: value('idea'),
                  quantity: value('quantity'),
                  size: value('size'),
                  colours: value('colours'),
                  words: value('words'),
                  neededBy: value('neededBy'),
                  place: value('place'),
                  photos,
                }),
              );
              setSent({ link, photos });
              // Not "noopener": a blocked pop-up is detected by the missing window and this page opens the chat.
              if (!window.open(link, '_blank')) window.location.assign(link);
            })}
            className="space-y-6"
          >
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">
                {copy.about} <span className="font-normal text-text-muted">(optional)</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={about === option}
                    onClick={() => setAbout(about === option ? '' : option)}
                    className="min-h-11 rounded-full border border-text-muted/50 bg-surface px-4 text-left text-sm hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-brand-contrast"
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>
            <TextAreaField name="idea" label={copy.idea} placeholder={copy.placeholder} rows={4} minLength={5} maxLength={900} required />
            <div className="grid gap-4 @md:grid-cols-2">
              <TextField name="name" label="Your name" autoComplete="name" maxLength={80} required />
              <TextField
                name="quantity"
                label="How many?"
                type="number"
                inputMode="numeric"
                min={1}
                max={100000}
                defaultValue={kind === 'custom' ? '1' : undefined}
                required
              />
              <TextField name="size" label="Size" placeholder="For example 2 × 3 feet" maxLength={80} />
              <TextField name="colours" label="Colours" placeholder="For example cream and maroon" maxLength={120} />
              <TextField name="words" label={copy.words} maxLength={160} />
              <TextField name="neededBy" label="Needed by" type="date" min={today} />
              <TextField name="place" label="City to deliver to" autoComplete="address-level2" maxLength={80} />
            </div>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-surface-muted p-4">
              <input type="checkbox" name="photos" value="yes" defaultChecked className="mt-0.5 size-5 shrink-0 accent-brand" />
              <span className="text-sm">
                <span className="block font-semibold">I have photos to show you</span>
                You add them in WhatsApp, right after sending this message.
              </span>
            </label>
            <button type="submit" disabled={!whatsapp} className={`${buttonClass()} w-full disabled:opacity-50 sm:w-auto`}>
              <WhatsAppIcon className="size-5" />
              Send on WhatsApp
            </button>
            {!whatsapp && <p className="text-sm text-text-muted">Our WhatsApp number is being added. Please email or call us for now.</p>}
          </form>
        </Panel>
      </div>

      {sent && (
        <section aria-labelledby="idea-next" className="rounded-3xl border border-border bg-surface p-5 sm:p-7">
          <h2 id="idea-next" ref={doneRef} tabIndex={-1} className="text-2xl font-semibold text-brand outline-none">
            WhatsApp is open with your message
          </h2>
          <ol className="mt-5 space-y-4">
            {[
              'Press send in WhatsApp.',
              ...(sent.photos ? ['Tap the 📎 or + button in the chat, choose your photos and send them too.'] : []),
              'We read your idea and reply there with a price.',
            ].map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-brand-contrast">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={sent.link} target="_blank" rel="noreferrer" className={buttonClass()}>
              <WhatsAppIcon className="size-5" />
              Open WhatsApp again
            </a>
            <button type="button" onClick={() => setSent(null)} className={buttonClass('outline')}>
              <Pencil aria-hidden="true" className="size-4" />
              Change my message
            </button>
          </div>
        </section>
      )}

      <aside className="rounded-3xl bg-surface-muted p-5 sm:p-7">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-brand">
          <Camera aria-hidden="true" className="size-5" />
          Photos that help
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li>A clear, close picture of the person, pet or design</li>
          <li>Something you like the look of, even a screenshot</li>
          <li>The wall or room where the piece will go</li>
        </ul>
        <a
          href={whatsappLink(whatsapp, `Hi Not a Thread, I have a question about ${kind} orders.`)}
          className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4 hover:text-brand-hover"
        >
          Just have a question? Chat with us
          <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </aside>
    </div>
  );
}
