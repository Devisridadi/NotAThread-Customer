import type { FormEvent } from 'react';

/**
 * Form handling for screens that are not connected to the API yet. Nothing is sent.
 * `post` keeps typed values out of the address bar if a form is submitted before the page is ready.
 */
export function previewSubmit(onValid: (data: FormData, form: HTMLFormElement) => void) {
  return {
    method: 'post' as const,
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onValid(new FormData(event.currentTarget), event.currentTarget);
    },
  };
}
