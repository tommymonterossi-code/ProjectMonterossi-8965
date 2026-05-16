import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { CheckCircle, XCircle, AlertCircle, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const add = useCallback((message: string, type: ToastType = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => remove(id), 3500);
  }, [remove]);

  const value: ToastContextValue = {
    toast: add,
    success: (m) => add(m, "success"),
    error: (m) => add(m, "error"),
    info: (m) => add(m, "info"),
  };

  const iconMap = {
    success: <CheckCircle size={14} style={{ color: "#a3e635", flexShrink: 0 }} />,
    error: <XCircle size={14} style={{ color: "#ef4444", flexShrink: 0 }} />,
    info: <AlertCircle size={14} style={{ color: "#06b6d4", flexShrink: 0 }} />,
  };

  const borderMap = {
    success: "#a3e63544",
    error: "#ef444444",
    info: "#06b6d444",
  };

  const bgMap = {
    success: "#a3e63511",
    error: "#ef444411",
    info: "#06b6d411",
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none"
        style={{ maxWidth: "340px" }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm pointer-events-auto animate-in"
            style={{
              background: bgMap[t.type],
              border: `1px solid ${borderMap[t.type]}`,
              backdropFilter: "blur(12px)",
              color: "#f8fafc",
              fontFamily: "Inter, sans-serif",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}
          >
            {iconMap[t.type]}
            <span className="flex-1 text-sm leading-snug">{t.message}</span>
            <button
              onClick={() => remove(t.id)}
              className="opacity-40 hover:opacity-100 transition-opacity"
              style={{ color: "#f8fafc" }}
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
