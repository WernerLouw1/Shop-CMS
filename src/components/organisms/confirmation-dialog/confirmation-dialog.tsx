import { useEffect, useRef } from "react";
import { ConfirmationDialogView } from "./confirmation-dialog-view";
import type { ConfirmationDialogProps } from "./properties";

export function ConfirmationDialog(props: ConfirmationDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (props.open) cancelRef.current?.focus();
  }, [props.open]);
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") props.onCancel();
  };
  return <ConfirmationDialogView {...props} cancelRef={cancelRef} onKeyDown={onKeyDown} />;
}
