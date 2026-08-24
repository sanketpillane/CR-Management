"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import clsx from "clsx";

type ToastType = "success" | "error" | "info";
type Toast = { id: number; type: ToastType; message: string };
type Push = (t: { type?: ToastType; message: string }) => void;

const ToastCtx = createContext<Push>(() => {});
export function useToast() {
  return useContext(ToastCtx);
}

const ICON = { success: CheckCircle2, error: AlertCircle, info: Info };
const TONE = {
  success: "text-emerald-600",
  error: "text-red-600",
  info: "text-indigo-600",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback<Push>(({ type = "success", message }) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => remove(id), 3500);
  }, [remove]);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2"
        aria-live="polite"
        role="status"
      >
        {toasts.map((t) => {
          const Icon = ICON[t.type];
          return (
            <div key={t.id} className="animate-pop pointer-events-auto card flex items-start gap-2.5 p-3 shadow-lg">
              <Icon className={clsx("mt-0.5 h-4.5 w-4.5 shrink-0", TONE[t.type])} />
              <p className="flex-1 text-sm text-slate-700 dark:text-slate-200">{t.message}</p>
              <button onClick={() => remove(t.id)} className="text-slate-400 hover:text-slate-600" aria-label="Dismiss">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
