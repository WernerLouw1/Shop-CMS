import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { alertMessages } from "./messages";
import type { AlertViewProps } from "./properties";

export function AlertView({ tone, children, onClose }: AlertViewProps) {
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div className={`alert alert-${tone}`} role={tone === "error" ? "alert" : "status"}>
      <Icon size={19} aria-hidden="true" />
      <span>{children}</span>
      {onClose && (
        <button onClick={onClose} aria-label={alertMessages.dismiss}>
          <X size={17} />
        </button>
      )}
    </div>
  );
}
