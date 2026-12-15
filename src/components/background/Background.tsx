"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

/** Partículas lentas em canvas (pausa fora da aba e respeita reduced-motion). */
function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const colors = ["96,165,250", "167,139,250", "34,211,238"];
    type P = { x: number; y: number; vx: number; vy: number; r: number; c: string; tw: number };
    let ps: P[] = [];

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, (w * h) / 22000));
      ps = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -Math.random() * 0.18 - 0.03,
        r: Math.random() * 1.3 + 0.3,
        c: colors[Math.floor(Math.random() * colors.length)],
        tw: Math.random() * Math.PI * 2,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.classList.contains("dark");
      for (const p of ps) {
        p.x += p.vx;
        p.y += p.vy;
        p.tw += 0.015;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        const a = (Math.sin(p.tw) * 0.35 + 0.55) * (dark ? 0.8 : 0.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},${a})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `rgba(${p.c},${a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    resize();
    if (reduce) draw();
    else raf = requestAnimationFrame(draw);
    if (reduce) cancelAnimationFrame(raf);

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(draw);
    };
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden />;
}

export function Background() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 2000], [0, -260]);
  const y2 = useTransform(scrollY, [0, 2000], [0, -140]);
  const y3 = useTransform(scrollY, [0, 2000], [0, 180]);
  const gridOpacity = useTransform(scrollY, [0, 700], [1, 0.25]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg">
      {/* Orbes de gradiente com parallax */}
      <motion.div style={{ y: y1 }} className="opacity-(--orb-opacity) absolute -top-48 left-[8%] size-[620px] rounded-full bg-blue-600/40 blur-[130px]" />
      <motion.div style={{ y: y2 }} className="opacity-(--orb-opacity) absolute -top-24 right-[2%] size-[520px] rounded-full bg-violet-600/40 blur-[130px]" />
      <motion.div style={{ y: y3 }} className="opacity-(--orb-opacity) absolute top-[55%] left-[35%] size-[460px] rounded-full bg-cyan-500/25 blur-[140px]" />

      {/* Grid 3D em perspectiva */}
      <motion.div style={{ opacity: gridOpacity }} className="absolute inset-x-0 top-0 h-[85vh] [perspective:700px]">
        <div className="grid-plane absolute inset-x-[-50%] top-[-10%] h-[160%] origin-top [transform:rotateX(62deg)] [mask-image:linear-gradient(to_bottom,black_0%,black_25%,transparent_75%)]" />
      </motion.div>
      <div className="absolute inset-x-0 top-0 h-[70vh] bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,transparent_0%,var(--bg)_100%)]" />

      <Particles />

      {/* Ruído e vinheta */}
      <div className="noise absolute inset-0 opacity-[0.035] mix-blend-overlay" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,var(--bg)_100%)] opacity-70" />
    </div>
  );
}
