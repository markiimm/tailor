"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Spotlight global que segue o cursor + atualiza as variáveis --mx/--my
 * de todos os elementos `.spotlight` (efeito de borda iluminada estilo Linear).
 */
export function CursorSpotlight() {
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const sx = useSpring(x, { stiffness: 180, damping: 26, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 180, damping: 26, mass: 0.5 });
  const bg = useMotionTemplate`radial-gradient(600px circle at ${sx}px ${sy}px, var(--spot), transparent 40%)`;

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    setEnabled(fine);
    if (!fine) return;
    let raf = 0;
    let last: PointerEvent | null = null;
    const update = () => {
      raf = 0;
      if (!last) return;
      const { clientX, clientY } = last;
      document.querySelectorAll<HTMLElement>(".spotlight").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
        el.style.setProperty("--mx", `${clientX - r.left}px`);
        el.style.setProperty("--my", `${clientY - r.top}px`);
        const near =
          clientX > r.left - 120 && clientX < r.right + 120 && clientY > r.top - 120 && clientY < r.bottom + 120;
        el.dataset.near = String(near);
      });
    };
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      last = e;
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [x, y]);

  if (!enabled) return null;
  return <motion.div aria-hidden style={{ background: bg }} className="pointer-events-none fixed inset-0 z-30 opacity-70 dark:opacity-100 dark:mix-blend-plus-lighter" />;
}
