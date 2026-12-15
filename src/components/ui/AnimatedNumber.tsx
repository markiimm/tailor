"use client";

import { animate, useInView, useMotionValue, useTransform, motion } from "framer-motion";
import { useEffect, useRef } from "react";

const formatter = new Intl.NumberFormat("pt-BR");

export function AnimatedNumber({ value, className, duration = 0.6 }: { value: number; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => formatter.format(Math.round(v)));

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, value, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [value, inView, mv, duration]);

  return (
    <motion.span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {text}
    </motion.span>
  );
}
