"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: Variant;
  size?: Size;
  children?: React.ReactNode;
}

const base =
  "group/btn relative inline-flex select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap font-medium outline-none transition-[color,background-color,border-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-violet-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "text-white bg-linear-to-r from-blue-500 via-violet-500 to-cyan-400 bg-[length:200%_100%] animate-gradient-x shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset,0_10px_30px_-10px_rgba(99,102,241,0.75)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.2)_inset,0_14px_40px_-10px_rgba(139,92,246,0.9)]",
  secondary:
    "glass text-fg hover:border-line-strong hover:bg-white/[0.06] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]",
  ghost: "text-muted hover:text-fg hover:bg-fg/[0.06]",
  danger: "text-rose-400 hover:text-rose-300 hover:bg-rose-500/10",
};

const sizes: Record<Size, string> = {
  sm: "h-8 rounded-lg px-3 text-xs",
  md: "h-10 rounded-xl px-4 text-sm",
  lg: "h-12 rounded-2xl px-6 text-[15px]",
  icon: "size-9 rounded-xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", className = "", children, ...props },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileHover={{ y: -1.5 }}
      whileTap={{ scale: 0.95, y: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 25 }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {/* reflexo de luz que atravessa o botão no hover */}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] bg-linear-to-r from-transparent via-white/25 to-transparent opacity-0 group-hover/btn:animate-shimmer group-hover/btn:opacity-100" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
});
