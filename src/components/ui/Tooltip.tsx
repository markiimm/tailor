"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { Kbd } from "./controls";

interface TooltipProps {
  /** Título curto */
  label: string;
  /** Explicação do que a ação faz */
  description?: string;
  /** Teclas do atalho, ex.: ["Ctrl", "↵"] */
  keys?: string[];
  side?: "top" | "bottom";
  children: React.ReactNode;
  className?: string;
}

/** Tooltip em vidro com descrição e atalho de teclado (hover e foco por teclado). */
export function Tooltip({ label, description, keys, side = "top", children, className = "" }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), 350);
  };
  const hide = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(false);
  };

  return (
    <span
      className={`relative inline-flex ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={hide}
      onFocusCapture={show}
      onBlurCapture={hide}
      onPointerDown={hide}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: side === "top" ? 6 : -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: side === "top" ? 4 : -4, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 600, damping: 34 }}
            className={`glass-strong pointer-events-none absolute left-1/2 z-[60] w-max max-w-64 -translate-x-1/2 rounded-xl px-3 py-2 text-left shadow-xl ${
              side === "top" ? "bottom-full mb-2" : "top-full mt-2"
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-fg">
              {label}
              {keys && (
                <span className="ml-auto flex gap-0.5">
                  {keys.map((k) => (
                    <Kbd key={k}>{k}</Kbd>
                  ))}
                </span>
              )}
            </span>
            {description && <span className="mt-0.5 block text-[11px] leading-snug font-normal text-muted">{description}</span>}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
