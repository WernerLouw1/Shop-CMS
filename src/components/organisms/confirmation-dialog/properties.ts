export interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface ConfirmationDialogViewProps extends ConfirmationDialogProps {
  cancelRef: React.RefObject<HTMLButtonElement | null>;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
}
