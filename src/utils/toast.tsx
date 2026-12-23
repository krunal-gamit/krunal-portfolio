import { useState, useCallback } from "react";
import { createId } from "./id";

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

const TOAST_DURATION = 2500;

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: Toast["type"] = "info") => {
    const id = createId();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, TOAST_DURATION);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
}

const toastVariantClasses: Record<Toast["type"], string> = {
  success: "bg-green text-bg",
  error: "bg-error text-ink",
  info: "border border-green-muted bg-surface-raised text-ink"
};

export function ToastContainer({ toasts, onRemove }: { toasts: Toast[]; onRemove: (id: string) => void }) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 left-4 z-[100] flex flex-col gap-2 md:right-auto md:bottom-6 md:left-6"
      role="region"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto cursor-pointer rounded-gui px-5 py-3 font-mono text-[13px] shadow-[0_4px_16px_rgba(0,0,0,0.4)] animate-toast-in motion-reduce:animate-none md:max-w-[320px] ${toastVariantClasses[toast.type]}`}
          onClick={() => onRemove(toast.id)}
          role="alert"
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}