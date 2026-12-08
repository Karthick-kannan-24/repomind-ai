
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, XCircle, X } from "lucide-react";

type ToastType = "success" | "error";

interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, message: string) => {
      const id = Date.now() + Math.random();

      setToasts((current) => [...current, { id, type, message }]);

      const duration = type === "success" ? 4000 : 5000;

setTimeout(() => removeToast(id), duration);
    },
    [removeToast],
  );

  const showSuccess = useCallback(
    (message: string) => addToast("success", message),
    [addToast],
  );

  const showError = useCallback(
    (message: string) => addToast("error", message),
    [addToast],
  );

  return (
    <ToastContext.Provider value={{ showSuccess, showError }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className={`flex items-start gap-3 rounded-xl border p-4 shadow-2xl backdrop-blur-xl ${
              toast.type === "success"
                ? "border-emerald-500/20 bg-[#151D19] text-emerald-300"
                : "border-red-500/20 bg-[#211519] text-red-300"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            ) : (
              <XCircle size={19} className="mt-0.5 shrink-0" />
            )}

            <p className="flex-1 text-sm leading-5">{toast.message}</p>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-70 transition hover:opacity-100"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
}
