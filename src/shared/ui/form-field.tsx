import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

const INPUT_CLASS =
  'min-h-12 w-full rounded-2xl border border-text-muted/50 bg-surface px-4 text-base text-text placeholder:text-text-muted/70 aria-invalid:border-danger';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label: string;
  hint?: string;
  error?: string | null;
  /** Fixed text before the value. */
  prefix?: string;
  /** A control before the field, such as a country code. */
  leading?: ReactNode;
  /** A control placed inside the field, after the value. */
  trailing?: ReactNode;
}

/** A labelled multi-line input. Optional unless `required` is set. */
export function TextAreaField({ label, ...input }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {!input.required && <span className="font-normal text-text-muted"> (optional)</span>}
      </label>
      <textarea id={id} rows={3} className={`${INPUT_CLASS} py-3`} {...input} />
    </div>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  /** Text of the first, empty choice. */
  placeholder: string;
  options: readonly { value: string; label: string }[];
}

/** A labelled drop-down. Optional unless `required` is set. */
export function SelectField({ label, placeholder, options, ...select }: SelectFieldProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {!select.required && <span className="font-normal text-text-muted"> (optional)</span>}
      </label>
      <select id={id} defaultValue="" className={INPUT_CLASS} {...select}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** A labelled input with an optional hint and error message. */
export function TextField({ label, hint, error, prefix, leading, trailing, className = '', ...input }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {!input.required && <span className="font-normal text-text-muted"> (optional)</span>}
      </label>
      <div className="flex items-center gap-2">
        {leading}
        {prefix && (
          <span aria-hidden="true" className="flex min-h-12 items-center rounded-2xl bg-surface-muted px-4 text-base">
            {prefix}
          </span>
        )}
        <div className="relative min-w-0 flex-1">
          <input
            id={id}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            className={`${INPUT_CLASS} ${trailing ? 'pr-14' : ''}`}
            {...input}
          />
          {trailing && <span className="absolute inset-y-0 right-1 flex items-center">{trailing}</span>}
        </div>
      </div>
      {hint && (
        <p id={hintId} className="mt-1.5 text-sm text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
