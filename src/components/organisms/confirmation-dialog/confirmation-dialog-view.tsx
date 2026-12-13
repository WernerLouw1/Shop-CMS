import { AlertTriangle, X } from "lucide-react";
import { Button } from "../../atoms/button";
import { confirmationDialogMessages } from "./messages";
import type { ConfirmationDialogViewProps } from "./properties";

export function ConfirmationDialogView({
  open,
  title,
  description,
  confirmLabel,
  destructive,
  onConfirm,
  onCancel,
  cancelRef,
  onKeyDown,
}: ConfirmationDialogViewProps) {
  if (!open) return null;
  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onCancel()}
    >
      <section
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-description"
        onKeyDown={onKeyDown}
      >
        <div className={`dialog-icon ${destructive ? "danger" : ""}`}>
          <AlertTriangle size={22} aria-hidden="true" />
        </div>
        <button
          className="dialog-close"
          aria-label={confirmationDialogMessages.close}
          onClick={onCancel}
        >
          <X size={19} />
        </button>
        <h2 id="dialog-title">{title}</h2>
        <p id="dialog-description">{description}</p>
        <div className="dialog-actions">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel}>
            {confirmationDialogMessages.cancel}
          </Button>
          <Button variant={destructive ? "danger" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}
