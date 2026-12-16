"use client";

import { motion } from "framer-motion";
import { useId } from "react";

interface SwitchProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}

export function Switch({ checked, onChange, label, hint }: SwitchProps) {
  const id = useId();
  return (
    <label htmlFor={id} className="group flex cursor-pointer items-center gap-2.5 select-none" title={hint}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative flex h-[22px] w-[38px] shrink-0 items-center rounded-full p-[3px] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-fg/40 ${
          checked ? "bg-linear-to-r from-zinc-400 to-zinc-400 shadow-[0_0_16px_-2px_rgba(255,255,255,0.24)]" : "bg-fg/10 group-hover:bg-fg/15"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 700, damping: 32 }}
          className={`size-4 rounded-full bg-white shadow-md ${checked ? "ml-auto" : ""}`}
        />
      </button>
      <span className="text-xs font-medium text-muted transition-colors group-hover:text-fg">{label}</span>
    </label>
  );
}

interface SegmentedProps<T extends string | number> {
  value: T;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: React.ReactNode; title?: string }>;
  layoutId: string;
  size?: "sm" | "md";
}

export function Segmented<T extends string | number>({ value, onChange, options, layoutId, size = "sm" }: SegmentedProps<T>) {
  return (
    <div className="relative flex rounded-xl bg-fg/[0.05] p-0.5 ring-1 ring-line ring-inset" role="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={`relative rounded-[10px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-fg/40 ${
              size === "sm" ? "min-h-9 px-2 py-1 text-xs sm:min-h-0 sm:px-2.5" : "px-3.5 py-1.5 text-sm"
            } ${active ? "text-fg" : "text-muted hover:text-fg"}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                className="absolute inset-0 rounded-[10px] bg-elevated shadow-[0_1px_2px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-line-strong dark:bg-white/[0.08]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-line-strong bg-fg/[0.04] px-1.5 text-[10px] font-medium text-muted shadow-[inset_0_-1px_0_var(--line-strong)]">
      {children}
    </kbd>
  );
}

export function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-fg/[0.04] px-2.5 py-1 text-xs font-medium text-muted ${className}`}>
      {children}
    </span>
  );
}
