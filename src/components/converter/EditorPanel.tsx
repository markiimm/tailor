"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, useState } from "react";

interface EditorPanelProps {
  title: React.ReactNode;
  icon: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  floatDelay?: number;
  glow?: "blue" | "violet";
  className?: string;
}

/**
 * Janela de editor em vidro: flutuação suave + tilt 3D sutil no hover.
 * O tilt é desativado enquanto o editor está em foco, para não atrapalhar a digitação.
 */
export function EditorPanel({ title, icon, actions, children, footer, floatDelay = 0, glow = "blue", className = "" }: EditorPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const cfg = { stiffness: 150, damping: 20 };
  const rotateX = useSpring(useTransform(py, [0, 1], [2.2, -2.2]), cfg);
  const rotateY = useSpring(useTransform(px, [0, 1], [-2.2, 2.2]), cfg);

  const onMove = (e: React.PointerEvent) => {
    if (focused || e.pointerType !== "mouse") return;
    const r = ref.current!.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className={`min-w-0 [perspective:1400px] ${className}`}>
      <motion.div
        animate={focused ? { y: 0 } : { y: [0, -5, 0] }}
        transition={focused ? { duration: 0.3 } : { duration: 7, repeat: Infinity, ease: "easeInOut", delay: floatDelay }}
      >
        <motion.div
          ref={ref}
          onPointerMove={onMove}
          onPointerLeave={reset}
          onFocusCapture={() => {
            setFocused(true);
            reset();
          }}
          onBlurCapture={() => setFocused(false)}
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          whileHover={{ z: 12 }}
          className="spotlight glass highlight group/panel relative flex flex-col rounded-3xl"
        >
          {/* brilho colorido atrás do painel */}
          <div
            aria-hidden
            className={`pointer-events-none absolute -inset-px -z-10 rounded-3xl opacity-0 blur-2xl transition-opacity duration-500 group-focus-within/panel:opacity-60 ${
              glow === "blue" ? "bg-fg/18" : "bg-fg/18"
            }`}
          />
          <div className="relative z-20 flex h-12 items-center gap-2 border-b border-line pr-1.5 pl-3 sm:gap-3 sm:pr-2 sm:pl-4">
            <div className="hidden gap-1.5 sm:flex lg:hidden xl:flex" aria-hidden>
              <span className="size-2.5 rounded-full bg-[#ff5f57]/90 transition-transform group-hover/panel:scale-110" />
              <span className="size-2.5 rounded-full bg-[#febc2e]/90 transition-transform delay-75 group-hover/panel:scale-110" />
              <span className="size-2.5 rounded-full bg-[#28c840]/90 transition-transform delay-150 group-hover/panel:scale-110" />
            </div>
            <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-muted">
              <span className="hidden sm:inline-flex">{icon}</span>
              {title}
            </div>
            <div className="ml-auto flex items-center gap-1">{actions}</div>
          </div>
          <div className={`relative h-[360px] overflow-hidden sm:h-[440px] lg:h-[480px] ${footer ? "" : "rounded-b-3xl"}`}>{children}</div>
          {footer && <div className="overflow-hidden rounded-b-3xl border-t border-line">{footer}</div>}
        </motion.div>
      </motion.div>
    </div>
  );
}
