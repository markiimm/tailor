"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Box, Hash, Layers, MousePointerClick, Palette, Ruler, Sparkles, Type } from "lucide-react";
import { useMemo, useState } from "react";
import { useConverter } from "@/components/converter/ConverterProvider";
import { convert, SUPPORTED_PROPERTY_COUNT } from "@/lib/converter";
import { SectionHeading } from "./SectionHeading";

interface Category {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** Cada item é um bloco CSS completo, para cobrir variantes também */
  items: string[];
}

const CATEGORIES: Category[] = [
  {
    id: "layout",
    label: "Layout",
    icon: <Box className="size-3.5" />,
    items: ["display: flex", "position: absolute", "inset: 0", "z-index: 50", "overflow: hidden", "aspect-ratio: 16 / 9", "grid-template-columns: repeat(3, 1fr)", "justify-content: space-between"],
  },
  {
    id: "spacing",
    label: "Espaçamento",
    icon: <Ruler className="size-3.5" />,
    items: ["padding: 12px 24px", "margin: 0 auto", "gap: 16px", "width: 100%", "max-width: 448px", "height: 100vh", "margin-top: -8px", "width: 33.333%"],
  },
  {
    id: "type",
    label: "Tipografia",
    icon: <Type className="size-3.5" />,
    items: ["font-size: 18px", "font-weight: 600", "line-height: 1.5", "letter-spacing: -0.025em", "text-transform: uppercase", "font-family: 'Inter', sans-serif", "text-overflow: ellipsis", "text-align: center"],
  },
  {
    id: "color",
    label: "Cores",
    icon: <Palette className="size-3.5" />,
    items: ["color: #3b82f6", "background-color: rgba(0, 0, 0, 0.5)", "border-color: hsl(270 95% 75%)", "background: linear-gradient(to right, #06b6d4, #8b5cf6)", "color: transparent", "fill: currentColor", "color: #1d3a5f", "accent-color: violet"],
  },
  {
    id: "effects",
    label: "Bordas & efeitos",
    icon: <Sparkles className="size-3.5" />,
    items: ["border: 1px solid #e5e7eb", "border-radius: 12px", "box-shadow: 0 10px 15px -3px rgba(0,0,0,.1)", "box-shadow: 0 0 0 3px #a5b4fc", "opacity: 0.75", "backdrop-filter: blur(12px)", "transform: translateY(-2px) scale(1.05)", "transition: all .2s ease-in-out"],
  },
  {
    id: "variants",
    label: "Variantes",
    icon: <MousePointerClick className="size-3.5" />,
    items: ["&:hover { color: #fff }", "&:focus-visible { outline: 2px solid #60a5fa }", "&::placeholder { color: #9ca3af }", "@media (min-width: 768px) { display: grid }", "@media (prefers-color-scheme: dark) { background: #000 }", "&:disabled { opacity: .5 }", "&::before { content: '' }", "&:nth-child(odd) { background: #fafafa }"],
  },
];

export function WhatConverts() {
  const { options } = useConverter();
  const [active, setActive] = useState(CATEGORIES[0].id);
  const cat = CATEGORIES.find((c) => c.id === active)!;

  const rows = useMemo(
    () =>
      cat.items.map((decl) => {
        const body = decl.includes("{") ? decl : `${decl};`;
        const r = convert(`.x { ${body} }`, { ...options, prefix: "" });
        return { decl, classes: r.rules.flatMap((x) => x.classes).join(" ") || "—" };
      }),
    [cat, options],
  );

  return (
    <section id="o-que-converte" className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="O que é convertido"
        icon={<Layers className="size-3.5" />}
        title={`${SUPPORTED_PROPERTY_COUNT}+ propriedades, uma escala.`}
        description="Os exemplos abaixo são gerados ao vivo pelo próprio conversor, com as configurações atuais. Mude a versão ou o modo de valores lá em cima e veja tudo se adaptar."
      />

      <div className="mt-12 flex flex-wrap justify-center gap-2 md:justify-start">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${active === c.id ? "text-fg" : "text-muted hover:text-fg"}`}
          >
            {active === c.id && (
              <motion.span layoutId="cat-pill" transition={{ type: "spring", stiffness: 450, damping: 34 }} className="glass-strong absolute inset-0 rounded-full shadow-[0_0_24px_-6px_rgba(255,255,255,0.21)]" />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              {c.icon}
              {c.label}
            </span>
          </button>
        ))}
      </div>

      <div className="glass highlight mt-6 overflow-hidden rounded-3xl">
        <div className="hidden grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-line px-6 py-3 text-[11px] font-semibold tracking-[0.14em] text-subtle uppercase md:grid">
          <span className="flex items-center gap-2">
            <Hash className="size-3" /> CSS
          </span>
          <span />
          <span>Tailwind v{options.version}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.ul key={active + options.version + options.valueMode + options.colorMode} initial="hidden" animate="show" exit="exit" variants={{ show: { transition: { staggerChildren: 0.04 } } }}>
            {rows.map((r) => (
              <motion.li
                key={r.decl}
                variants={{
                  hidden: { opacity: 0, x: -14 },
                  show: { opacity: 1, x: 0 },
                  exit: { opacity: 0, transition: { duration: 0.12 } },
                }}
                className="group grid items-center gap-2 border-b border-line px-6 py-3.5 transition-colors last:border-0 hover:bg-fg/[0.025] md:grid-cols-[1fr_auto_1fr] md:gap-4"
              >
                <code className="font-mono text-[13px] text-fg/75 dark:text-fg/75">{r.decl}</code>
                <ArrowRight className="hidden size-4 text-subtle transition-[translate,color] duration-300 group-hover:translate-x-1 group-hover:text-fg/75 md:block" />
                <code className="font-mono text-[13px] font-medium break-all text-fg/75 dark:text-fg/75">{r.classes}</code>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </section>
  );
}
