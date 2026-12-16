"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Columns2,
  Layers2,
  Monitor,
  Moon,
  MousePointer2,
  Smartphone,
  SplitSquareHorizontal,
  Sun,
  Tablet,
  TriangleAlert,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useConverter } from "@/components/converter/ConverterProvider";
import { ExampleGlyph } from "@/components/converter/ExampleGlyph";
import { Segmented } from "@/components/ui/controls";
import { Tooltip } from "@/components/ui/Tooltip";
import { EXAMPLES } from "@/lib/examples";
import { compareSnapshots, frameScript, type SnapItem } from "@/lib/fidelity";
import { SectionHeading } from "./SectionHeading";

type Mode = "split" | "slider" | "diff";
type Device = "mobile" | "tablet" | "desktop";
type Surface = "light" | "dark";
type Side = "original" | "tailwind";

const DEVICE_WIDTH: Record<Device, number | null> = { mobile: 375, tablet: 768, desktop: null };

const escapeStyle = (css: string) => css.replace(/<\/style/gi, "<\\/style");

const bg = (surface: Surface) => (surface === "dark" ? "#09090b" : "#f4f4f5");

const shell = (surface: Surface, page = false) =>
  page
    ? `html,body{min-height:100%;background:${bg(surface)}}.__wrap{display:block;width:100%}`
    : `
html,body{min-height:100%}
body{display:flex;align-items:center;justify-content:center;padding:28px;min-height:100vh;
background:${surface === "dark" ? "#09090b" : "#f4f4f5"};
background-image:radial-gradient(${surface === "dark" ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.07)"} 1px,transparent 1px);background-size:18px 18px;}
.__wrap{width:100%;display:flex;justify-content:center}`;

function originalDoc(css: string, html: string, surface: Surface, nonce: string, page: boolean) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;border:0 solid}
body{font-family:ui-sans-serif,system-ui,sans-serif,"Apple Color Emoji","Segoe UI Emoji";line-height:1.5;-webkit-font-smoothing:antialiased}
button,input,select,textarea{font:inherit;color:inherit;background:transparent}
button{cursor:pointer}a{color:inherit;text-decoration:inherit}ul,ol{list-style:none}img,svg{display:block;max-width:100%}
${shell(surface, page)}
${escapeStyle(css)}
</style></head><body><div class="__wrap"><div id="__root" style="display:contents">${html}</div></div>${frameScript("original", nonce)}</body></html>`;
}

function tailwindDoc(origin: string, html: string, rootClass: string, surface: Surface, nonce: string, page: boolean) {
  const root = rootClass ? `<div id="__root" class="${rootClass}">${html}</div>` : `<div id="__root" style="display:contents">${html}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script src="${origin}/vendor/tailwindcss-browser.js"></script><style>${shell(surface, page)}</style></head><body><div class="__wrap">${root}</div>${frameScript("tailwind", nonce)}</body></html>`;
}

function Frame({ srcDoc, title, frameRef, onLoaded }: { srcDoc: string; title: string; frameRef?: (el: HTMLIFrameElement | null) => void; onLoaded?: () => void }) {
  const [loading, setLoading] = useState(true);
  useEffect(() => setLoading(true), [srcDoc]);
  return (
    <div className="relative size-full">
      <iframe
        ref={frameRef}
        title={title}
        srcDoc={srcDoc}
        sandbox="allow-scripts"
        onLoad={() => {
          setTimeout(() => setLoading(false), 200);
          onLoaded?.();
        }}
        className="size-full"
      />
      <AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-bg/30 backdrop-blur-sm">
            <span className="size-5 animate-spin rounded-full border-2 border-fg/30 border-t-transparent" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SideLabel({ side, className = "", bottom = false }: { side: Side; className?: string; bottom?: boolean }) {
  const original = side === "original";
  return (
    <span
      className={`pointer-events-none absolute ${bottom ? "bottom-3" : "top-3"} z-10 flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide uppercase backdrop-blur-md ${
        original ? "bg-fg/9 text-fg/75 ring-1 ring-fg/30" : "bg-fg/9 text-fg/75 ring-1 ring-fg/30"
      } ${className}`}
    >
      <span className={`size-1.5 rounded-full ${original ? "bg-fg/70" : "bg-fg/70"}`} />
      {original ? "Antes · CSS" : "Depois · Tailwind"}
    </span>
  );
}

function ScoreRing({ score }: { score: number | null }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const pct = score ?? 0;
  const color = pct >= 95 ? "#34d399" : pct >= 80 ? "#fbbf24" : "#fb7185";
  return (
    <div className="relative grid size-14 shrink-0 place-items-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="currentColor" strokeWidth="5" className="text-fg/10" />
        <motion.circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (c * pct) / 100 }}
          transition={{ type: "spring", stiffness: 60, damping: 18 }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <span className="text-xs font-bold tabular-nums text-fg">{score === null ? "…" : `${Math.round(score)}%`}</span>
    </div>
  );
}

export function BeforeAfter() {
  const { convertedCss, markup, exampleId, loadCss, options, setOption } = useConverter();
  const example = EXAMPLES.find((e) => e.id === exampleId);
  const [mode, setMode] = useState<Mode>("split");
  const [device, setDevice] = useState<Device>("desktop");
  const [surface, setSurface] = useState<Surface>(example?.surface ?? "dark");
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(-1);
  const [snaps, setSnaps] = useState<{ original?: SnapItem[]; tailwind?: SnapItem[] }>({});
  const [showIssues, setShowIssues] = useState(false);
  const [origin, setOrigin] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const frames = useRef<Record<string, HTMLIFrameElement | null>>({});

  useEffect(() => setOrigin(window.location.origin), []);
  const page = example?.layout === "page" && markup.original === example.html;
  useEffect(() => {
    if (!example) return;
    setSurface(example.surface);
    // Sites de página inteira ficam melhores no slider, em largura total
    setMode(example.layout === "page" ? "slider" : "split");
  }, [example]);

  // Documentos com debounce (evita recarregar o iframe a cada tecla)
  const input = useMemo(() => ({ css: convertedCss, markup, surface, page }), [convertedCss, markup, surface, page]);
  const [docInput, setDocInput] = useState(input);
  useEffect(() => {
    const id = setTimeout(() => setDocInput(input), 350);
    return () => clearTimeout(id);
  }, [input]);

  const docs = useMemo(() => {
    // Só monta os documentos no cliente: o nonce aleatório no SSR gerava erro de hidratação.
    if (!origin) return { nonce: "", original: "", tailwind: "" };
    const nonce = Math.random().toString(36).slice(2);
    return {
      nonce,
      original: originalDoc(docInput.css, docInput.markup.original, docInput.surface, nonce, docInput.page),
      tailwind: tailwindDoc(origin, docInput.markup.tailwind, docInput.markup.rootClass, docInput.surface, nonce, docInput.page),
    };
  }, [docInput, origin]);

  useEffect(() => {
    setSnaps({});
    setHover(-1);
  }, [docs.nonce]);

  // Mensagens dos iframes: snapshots de estilo e hover sincronizado
  const highlight = useCallback((index: number) => {
    for (const f of Object.values(frames.current)) f?.contentWindow?.postMessage({ __tailorHL: 1, index }, "*");
  }, []);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { __tailor?: number; type?: string; side?: Side; nonce?: string; items?: SnapItem[]; index?: number };
      if (!d?.__tailor || d.nonce !== docs.nonce) return;
      if (d.type === "scroll" && d.side) {
        const other = frames.current[d.side === "original" ? "tailwind" : "original"];
        other?.contentWindow?.postMessage({ __tailorScroll: 1, y: (d as { y?: number }).y ?? 0 }, "*");
      }
      if (d.type === "snap" && d.side && d.items) setSnaps((s) => ({ ...s, [d.side!]: d.items }));
      if (d.type === "hover" && typeof d.index === "number") {
        setHover(d.index);
        highlight(d.index);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [docs.nonce, highlight]);

  const report = useMemo(() => (snaps.original && snaps.tailwind ? compareSnapshots(snaps.original, snaps.tailwind) : null), [snaps]);
  const hovered = hover >= 0 ? { o: snaps.original?.[hover], t: snaps.tailwind?.[hover] } : null;
  const hoveredIssues = report?.mismatches.filter((m) => m.index === hover) ?? [];

  const move = (clientX: number) => {
    const r = boxRef.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const width = DEVICE_WIDTH[device];
  const viewportStyle = { width: width ? `min(100%, ${width}px)` : "100%" };
  const frameRef = (side: Side) => (el: HTMLIFrameElement | null) => {
    frames.current[side] = el;
  };

  const renderSide = (side: Side) => (
    <Frame srcDoc={side === "original" ? docs.original : docs.tailwind} title={side === "original" ? "CSS original" : "Tailwind"} frameRef={frameRef(side)} />
  );

  return (
    <section id="antes-depois" className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Antes vs Depois"
        icon={<SplitSquareHorizontal className="size-3.5" />}
        title="Pixel a pixel, lado a lado."
        description="O mesmo HTML renderizado com o seu CSS e com as classes geradas. Passe o mouse em um elemento para destacá-lo nos dois lados e ver suas classes."
      />

      {/* Exemplos rápidos */}
      <div className="mt-10 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[11px] font-semibold tracking-[0.14em] text-subtle uppercase">Testar com</span>
        {EXAMPLES.map((ex) => {
          const active = ex.id === exampleId;
          return (
            <motion.button
              key={ex.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => loadCss(ex.css, { exampleId: ex.id })}
              className={`relative inline-flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-xs font-medium transition-colors ${
                active ? "text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {active && <motion.span layoutId="ba-example" transition={{ type: "spring", stiffness: 450, damping: 34 }} className="glass-strong absolute inset-0 rounded-full" />}
              <span className="relative grid size-6 place-items-center rounded-full text-white" style={{ background: "var(--tile)" }}>
                <ExampleGlyph icon={ex.icon} className="size-3" />
              </span>
              <span className="relative">{ex.name}</span>
            </motion.button>
          );
        })}
        {!example && <span className="glass-strong rounded-full px-3.5 py-1.5 text-xs font-medium text-fg">Seu CSS</span>}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 80, damping: 18 }}
        className="glass highlight mt-5 overflow-hidden rounded-3xl"
      >
        {/* Barra de controles */}
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
          <Segmented
            layoutId="seg-ba-mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "split", label: <><Columns2 className="size-3.5" /> Lado a lado</>, title: "Os dois resultados, um ao lado do outro" },
              { value: "slider", label: <><SplitSquareHorizontal className="size-3.5" /> Slider</>, title: "Arraste a divisória para comparar" },
              { value: "diff", label: <><Layers2 className="size-3.5" /> Diferença</>, title: "Sobrepõe os dois: o que é idêntico fica preto" },
            ]}
          />
          <Segmented
            layoutId="seg-ba-device"
            value={device}
            onChange={setDevice}
            options={[
              { value: "mobile", label: <Smartphone className="size-3.5" />, title: "Mobile · 375px" },
              { value: "tablet", label: <Tablet className="size-3.5" />, title: "Tablet · 768px (ativa md:)" },
              { value: "desktop", label: <Monitor className="size-3.5" />, title: "Largura total" },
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

          {/* Fidelidade */}
          <Tooltip label="Fidelidade visual" description="Compara os estilos computados de cada elemento (tamanho, cores, espaçamentos, tipografia, bordas…) nos dois lados.">
            <button
              type="button"
              onClick={() => report?.mismatches.length && setShowIssues((v) => !v)}
              className="ml-auto flex items-center gap-3 rounded-2xl py-1 pr-3 pl-1 transition-colors hover:bg-fg/[0.04]"
            >
              <ScoreRing score={report?.score ?? null} />
              <span className="text-left leading-tight">
                <span className="block text-sm font-semibold text-fg">Fidelidade visual</span>
                <span className="block text-[11px] text-subtle">
                  {!report ? "medindo…" : report.mismatches.length ? `${report.mismatches.length} diferença(s) · ver detalhes` : `${report.checks} verificações idênticas`}
                </span>
              </span>
              {report && report.mismatches.length > 0 && (
                <motion.span animate={{ rotate: showIssues ? 180 : 0 }}>
                  <ChevronDown className="size-4 text-muted" />
                </motion.span>
              )}
            </button>
          </Tooltip>
        </div>

        {/* Lista de diferenças */}
        <AnimatePresence initial={false}>
          {showIssues && report && report.mismatches.length > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-b border-line">
              <ul className="max-h-56 overflow-y-auto px-4 py-2">
                {report.mismatches.map((m, i) => (
                  <li
                    key={i}
                    onMouseEnter={() => {
                      setHover(m.index);
                      highlight(m.index);
                    }}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-1.5 text-xs hover:bg-fg/[0.04]"
                  >
                    <code className="font-mono text-fg/75">
                      &lt;{m.tag}&gt;{m.cls ? ` .${m.cls.split(" ")[0]}` : ""}
                    </code>
                    <span className="font-mono text-muted">{m.prop}</span>
                    <span className="font-mono text-fg/75">{m.original}</span>
                    <ArrowRight className="size-3 text-subtle" />
                    <span className="font-mono text-fg/75">{m.tailwind}</span>
                  </li>
                ))}
              </ul>
              {options.colorMode === "palette" && report.mismatches.some((m) => m.prop.includes("color")) && (
                <div className="flex flex-wrap items-center gap-2 border-t border-line px-6 py-2.5 text-xs text-muted">
                  <TriangleAlert className="size-3.5 text-amber-400" />
                  Diferenças de cor vêm do arredondamento para a paleta Tailwind.
                  <button onClick={() => setOption("colorMode", "keep")} className="font-medium text-fg/75 hover:text-fg/75">
                    Usar cores exatas (Manter hex) →
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Área de renderização */}
        <div className="relative bg-black/[0.02] p-3 sm:p-4 dark:bg-black/20">
          <AnimatePresence mode="wait">
            {mode === "split" && (
              <motion.div key="split" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`grid gap-3 ${device === "desktop" ? "md:grid-cols-2" : device === "tablet" ? "xl:grid-cols-2" : "sm:grid-cols-2"}`}>
                {(["original", "tailwind"] as const).map((side) => (
                  <div key={side} className="flex justify-center">
                    <motion.div layout transition={{ type: "spring", stiffness: 200, damping: 28 }} style={viewportStyle} className={`relative ${page ? "h-[600px]" : "h-[440px]"} overflow-hidden rounded-2xl ring-1 ring-line`}>
                      <SideLabel side={side} bottom={page} className="left-3" />
                      {renderSide(side)}
                    </motion.div>
                  </div>
                ))}
              </motion.div>
            )}
            {mode !== "split" && (
              <motion.div key="stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-center">
                <motion.div
                  layout
                  ref={boxRef}
                  style={viewportStyle}
                  transition={{ type: "spring", stiffness: 200, damping: 28 }}
                  className={`relative ${page ? "h-[640px]" : "h-[480px]"} overflow-hidden rounded-2xl ring-1 ring-line select-none`}
                >
                  {mode === "slider" ? (
                    <>
                      <SideLabel side="original" bottom={page} className="left-3" />
                      <SideLabel side="tailwind" bottom={page} className="right-3" />
                    </>
                  ) : (
                    <span style={page ? { top: "auto", bottom: 12 } : undefined} className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-fg/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-fg uppercase backdrop-blur-md">
                      Preto = idêntico · cores = diferença
                    </span>
                  )}
                  <div className="absolute inset-0">{renderSide("original")}</div>
                  <div
                    className="absolute inset-0"
                    style={mode === "slider" ? { clipPath: `inset(0 0 0 ${pos}%)` } : { mixBlendMode: "difference" }}
                  >
                    {renderSide("tailwind")}
                  </div>
                  {mode === "slider" && (
                    <>
                      {dragging && (
                        <div
                          className="absolute inset-0 z-20 cursor-ew-resize"
                          onPointerMove={(e) => move(e.clientX)}
                          onPointerUp={() => setDragging(false)}
                          onPointerLeave={() => setDragging(false)}
                        />
                      )}
                      <div className="absolute inset-y-0 z-30 w-px bg-linear-to-b from-zinc-300 via-zinc-300 to-zinc-300 shadow-[0_0_20px_rgba(255,255,255,0.25)]" style={{ left: `${pos}%` }}>
                        <motion.button
                          type="button"
                          aria-label="Arraste para comparar (setas ← →)"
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
                          className="glass-strong absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full shadow-[0_0_30px_rgba(255,255,255,0.17)]"
                        >
                          <SplitSquareHorizontal className="size-4 text-fg/75" />
                        </motion.button>
                      </div>
                    </>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Inspetor */}
        <div className="min-h-[68px] border-t border-line px-4 py-3">
          <AnimatePresence mode="wait" initial={false}>
            {hovered?.o ? (
              <motion.div key={`h-${hover}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} className="flex flex-col gap-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <code className="rounded-md bg-fg/6 px-1.5 py-0.5 font-mono font-semibold text-fg/75">&lt;{hovered.o.tag}&gt;</code>
                  <code className="font-mono text-fg/75">{hovered.o.cls ? `.${hovered.o.cls.split(" ").join(" .")}` : "(sem classe)"}</code>
                  <span className="text-subtle">
                    {Math.round(hovered.o.w)}×{Math.round(hovered.o.h)}px
                  </span>
                  {hoveredIssues.length ? (
                    <span className="flex items-center gap-1 text-amber-400">
                      <TriangleAlert className="size-3" /> {hoveredIssues.map((m) => m.prop).join(", ")}
                    </span>
                  ) : (
                    report && (
                      <span className="flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="size-3" /> idêntico
                      </span>
                    )
                  )}
                </div>
                <code className="font-mono leading-relaxed break-all text-fg/75 dark:text-fg/75">{hovered.t?.cls || "—"}</code>
              </motion.div>
            ) : (
              <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-full items-center gap-2 py-3 text-xs text-subtle">
                <MousePointer2 className="size-3.5" />
                Passe o mouse sobre um elemento da pré-visualização para inspecioná-lo. Os estados (hover, focus) funcionam de verdade.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      <p className="mt-4 text-center text-xs text-subtle">
        Renderizado com o Tailwind v4 empacotado no próprio Tailor{options.version === 3 ? " (as classes v3 são traduzidas para o equivalente v4 na pré-visualização)" : ""}.
      </p>
    </section>
  );
}
