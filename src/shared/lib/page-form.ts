import type { FormEvent } from 'react';

/**
 * A form handled in the page. `post` keeps typed values out of the address bar if it is submitted before
 * the page is ready.
 */
export function pageForm(onValid: (data: FormData, form: HTMLFormElement) => void) {
  return {
    method: 'post' as const,
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onValid(new FormData(event.currentTarget), event.currentTarget);
    },
  };
}
