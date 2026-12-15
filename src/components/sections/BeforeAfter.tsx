"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Columns2, Moon, Sun, SplitSquareHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useConverter } from "@/components/converter/ConverterProvider";
import { Segmented } from "@/components/ui/controls";
import { EXAMPLES } from "@/lib/examples";
import { SectionHeading } from "./SectionHeading";

const escapeStyle = (css: string) => css.replace(/<\/style/gi, "<\\/style");

const shell = (surface: "light" | "dark") => `
html,body{height:100%}
body{display:flex;align-items:center;justify-content:center;padding:28px;min-height:100%;
background:${surface === "dark" ? "#09090b" : "#f4f4f5"};
background-image:radial-gradient(${surface === "dark" ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.07)"} 1px,transparent 1px);background-size:18px 18px;}
.__wrap{width:100%;display:flex;justify-content:center}`;

function originalDoc(css: string, html: string, surface: "light" | "dark") {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;border:0 solid}
body{font-family:ui-sans-serif,system-ui,sans-serif,"Apple Color Emoji","Segoe UI Emoji";line-height:1.5;-webkit-font-smoothing:antialiased}
button,input,select,textarea{font:inherit;color:inherit;background:transparent}
button{cursor:pointer}a{color:inherit;text-decoration:inherit}ul,ol{list-style:none}img,svg{display:block;max-width:100%}
${shell(surface)}
${escapeStyle(css)}
</style></head><body><div class="__wrap">${html}</div></body></html>`;
}

function tailwindDoc(html: string, rootClass: string, version: 3 | 4, surface: "light" | "dark") {
  const script =
    version === 4
      ? `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>`
      : `<script src="https://cdn.tailwindcss.com"></script>`;
  return `<!doctype html><html><head><meta charset="utf-8">${script}<style>${shell(surface)}</style></head><body><div class="__wrap">${rootClass ? `<div class="${rootClass}">${html}</div>` : html}</div></body></html>`;
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

function Frame({ srcDoc, title, className = "" }: { srcDoc: string; title: string; className?: string }) {
  const [loading, setLoading] = useState(true);
  useEffect(() => setLoading(true), [srcDoc]);
  return (
    <div className={`relative size-full ${className}`}>
      <iframe title={title} srcDoc={srcDoc} sandbox="allow-scripts" onLoad={() => setTimeout(() => setLoading(false), 150)} className="size-full" />
      <AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-bg/40 backdrop-blur-sm">
            <span className="size-5 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Label({ children, tone }: { children: React.ReactNode; tone: "blue" | "cyan" }) {
  return (
    <span
      className={`pointer-events-none absolute top-3 z-10 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide uppercase backdrop-blur-md ${
        tone === "blue" ? "left-3 bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30" : "right-3 bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30"
      }`}
    >
      {children}
    </span>
  );
}

export function BeforeAfter() {
  const { css, markup, options, exampleId } = useConverter();
  const [mode, setMode] = useState<"split" | "slider">("split");
  const example = EXAMPLES.find((e) => e.id === exampleId);
  const [surface, setSurface] = useState<"light" | "dark">(example?.surface ?? "dark");
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (example) setSurface(example.surface);
  }, [example]);

  const original = useDebounced(originalDoc(css, markup.original, surface), 450);
  const tailwind = useDebounced(tailwindDoc(markup.tailwind, markup.rootClass, options.version, surface), 450);

  const move = (clientX: number) => {
    const r = boxRef.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <section id="antes-depois" className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow="Antes vs Depois"
        icon={<SplitSquareHorizontal className="size-3.5" />}
        title="Pixel a pixel, lado a lado."
        description="O elemento renderizado com o seu CSS original e com as classes Tailwind geradas — atualizado enquanto você digita. Passe o mouse para testar hovers."
      >
        <div className="flex items-center gap-2">
          <Segmented
            layoutId="seg-ba-mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "split", label: <><Columns2 className="size-3.5" /> Lado a lado</> },
              { value: "slider", label: <><SplitSquareHorizontal className="size-3.5" /> Comparar</> },
            ]}
          />
          <Segmented
            layoutId="seg-ba-surface"
            value={surface}
            onChange={setSurface}
            options={[
              { value: "light", label: <Sun className="size-3.5" />, title: "Fundo claro" },
              { value: "dark", label: <Moon className="size-3.5" />, title: "Fundo escuro" },
            ]}
          />
        </div>
      </SectionHeading>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 80, damping: 18 }}
        className="mt-12"
      >
        <AnimatePresence mode="wait">
          {mode === "split" ? (
            <motion.div key="split" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-4 md:grid-cols-2">
              {[
                { doc: original, label: "CSS original", tone: "blue" as const },
                { doc: tailwind, label: `Tailwind v${options.version}`, tone: "cyan" as const },
              ].map((p) => (
                <div key={p.label} className="spotlight glass highlight relative h-[420px] overflow-hidden rounded-3xl">
                  <span
                    className={`pointer-events-none absolute top-3 left-3 z-10 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide uppercase backdrop-blur-md ${
                      p.tone === "blue" ? "bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30" : "bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30"
                    }`}
                  >
                    {p.label}
                  </span>
                  <Frame srcDoc={p.doc} title={p.label} />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="slider"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              ref={boxRef}
              className="glass highlight relative h-[460px] overflow-hidden rounded-3xl select-none"
            >
              <Label tone="blue">CSS original</Label>
              <Label tone="cyan">Tailwind v{options.version}</Label>
              <div className="absolute inset-0">
                <Frame srcDoc={original} title="CSS original" />
              </div>
              <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
                <Frame srcDoc={tailwind} title="Tailwind" />
              </div>
              {/* captura o ponteiro durante o arraste (iframes engolem eventos) */}
              {dragging && (
                <div
                  className="absolute inset-0 z-20 cursor-ew-resize"
                  onPointerMove={(e) => move(e.clientX)}
                  onPointerUp={() => setDragging(false)}
                  onPointerLeave={() => setDragging(false)}
                />
              )}
              <div className="absolute inset-y-0 z-30 w-px bg-linear-to-b from-blue-400 via-violet-400 to-cyan-400 shadow-[0_0_20px_rgba(139,92,246,0.8)]" style={{ left: `${pos}%` }}>
                <motion.button
                  type="button"
                  aria-label="Arraste para comparar"
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.95 }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
                    if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
                  }}
                  className="glass-strong absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full shadow-[0_0_30px_rgba(139,92,246,0.5)]"
                >
                  <SplitSquareHorizontal className="size-4 text-violet-400" />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="mt-4 text-center text-xs text-subtle">
          A versão Tailwind é renderizada com o CDN oficial (v{options.version}). Pequenas diferenças podem vir do preflight do Tailwind.
        </p>
      </motion.div>
    </section>
  );
}
