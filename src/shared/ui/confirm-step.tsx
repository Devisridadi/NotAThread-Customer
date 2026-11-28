import { buttonClass } from './button-link';

interface ConfirmStepProps {
  question: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** An in-place "are you sure?" step. Focus starts on the safe choice. Use inside a client component. */
export function ConfirmStep({ question, confirmLabel, cancelLabel, onConfirm, onCancel }: ConfirmStepProps) {
  return (
    <div role="group" aria-label={question} className="space-y-3 rounded-2xl bg-surface-muted p-4">
      <p className="text-sm font-semibold">{question}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button type="button" onClick={onConfirm} className={buttonClass()}>
          {confirmLabel}
        </button>
        <button type="button" autoFocus onClick={onCancel} className={buttonClass('outline')}>
          {cancelLabel}
        </button>
      </div>
    </div>
  );
}
