'use client';

import { useRef, useState, type FormEvent } from 'react';
import { HOME_COUNTRY } from '@nat/contracts/countries';
import type { z } from 'zod';
import { ApiError, UNREACHABLE } from './api-client';
import { joinPhone } from './phone';

/** Problems found before sending, by input name. */
class FieldProblems extends Error {
  constructor(readonly fields: Record<string, string>) {
    super('Check the highlighted details and try again.');
  }
}

/** Where the contracts name a value differently from the form's input. */
type Names = Record<string, string>;

function byInput(details: { field: string; issue: string }[], names: Names): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const { field, issue } of details) fields[names[field] ?? field] ??= issue;
  return fields;
}

/** A trimmed text value from a form, or an empty string. */
export function text(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

/** The number from a `MobileField`, with its country code. */
export function phone(data: FormData, name = 'mobile'): string {
  return joinPhone(text(data, name), text(data, `${name}Country`) || HOME_COUNTRY);
}

/** A value exactly as typed, for passwords. */
export function raw(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

/**
 * A form that sends to the API: waiting state, field errors and one message. `check` applies the same
 * rules the server applies.
 */
export function useApiForm(names: Names = {}) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const busy = useRef(false);

  function check<T extends z.ZodType>(schema: T, value: unknown): void {
    const result = schema.safeParse(value);
    if (result.success) return;
    const details = result.error.issues.map((issue) => ({ field: issue.path.join('.'), issue: issue.message }));
    throw new FieldProblems(byInput(details, names));
  }

  function fail(form: HTMLFormElement, error: unknown) {
    const fields =
      error instanceof FieldProblems
        ? error.fields
        : error instanceof ApiError
          ? byInput(error.details, names)
          : {};
    setErrors(fields);
    setMessage(error instanceof FieldProblems || error instanceof ApiError ? error.message : UNREACHABLE);
    // Move to the first field that needs attention.
    const first = [...form.elements].find(
      (element): element is HTMLInputElement => element instanceof HTMLInputElement && element.name in fields,
    );
    first?.focus();
  }

  /**
   * Props for the `<form>`. `post` keeps typed values out of the address bar if a form is submitted
   * before the page is ready. Return `'leaving'` when the page is about to change, so the button stays
   * disabled.
   */
  function props(handle: (data: FormData, form: HTMLFormElement) => Promise<'leaving' | void>) {
    return {
      method: 'post' as const,
      onSubmit: (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (busy.current) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        busy.current = true;
        setPending(true);
        setMessage(null);
        setErrors({});
        void handle(data, form).then(
          (result) => {
            if (result === 'leaving') return;
            busy.current = false;
            setPending(false);
          },
          (error: unknown) => {
            busy.current = false;
            setPending(false);
            fail(form, error);
          },
        );
      },
    };
  }

  return {
    props,
    check,
    pending,
    message,
    errors,
    clear() {
      setMessage(null);
      setErrors({});
    },
  };
}
