"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Info } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState } from "react";

type Variant = "success" | "error" | "info";

interface Toast {
  id: number;
  title: string;
  description?: string;
  variant: Variant;
}

interface ToastCtx {
  toast: (t: { title: string; description?: string; variant?: Variant }) => void;
}

const Ctx = createContext<ToastCtx>({ toast: () => {} });

function AnimatedCheck() {
  return (
    <motion.svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.65, 0, 0.35, 1] }}
      />
    </motion.svg>
  );
}

const STYLES: Record<Variant, string> = {
  success: "from-emerald-400 to-zinc-300 text-black",
  error: "from-rose-500 to-orange-400 text-white",
  info: "from-zinc-100 to-zinc-300 text-zinc-900",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const toast = useCallback<ToastCtx["toast"]>(({ title, description, variant = "success" }) => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2800);
  }, []);

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.9, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 12, scale: 0.95, filter: "blur(4px)" }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="glass-strong highlight pointer-events-auto flex min-w-64 max-w-sm items-center gap-3 rounded-2xl py-2.5 pr-5 pl-2.5"
            >
              <motion.span
                initial={{ scale: 0.6, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", duration: 0.4, bounce: 0.3, delay: 0.05 }}
                className={`grid size-8 shrink-0 place-items-center rounded-xl bg-linear-to-br shadow-lg ${STYLES[t.variant]}`}
              >
                {t.variant === "success" ? <AnimatedCheck /> : t.variant === "error" ? <AlertTriangle className="size-4" /> : <Info className="size-4" />}
              </motion.span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg">{t.title}</p>
                {t.description && <p className="truncate text-xs text-muted">{t.description}</p>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
