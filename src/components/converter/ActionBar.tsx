"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Code2, Copy, Link2, Loader2, Shuffle, Sparkles, Trash2, Wand2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Kbd } from "@/components/ui/controls";
import { EXAMPLES } from "@/lib/examples";
import { useConverter } from "./ConverterProvider";
import { ExampleGlyph } from "./ExampleGlyph";

export function CopyIcon({ copied }: { copied: boolean }) {
  return (
    <span className="relative grid size-4 place-items-center">
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span key="c" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 600, damping: 20 }}>
            <Check className="size-4 text-emerald-400" />
          </motion.span>
        ) : (
          <motion.span key="i" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            <Copy className="size-4" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function ExampleMenu() {
  const { loadCss, exampleId } = useConverter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const pick = (id: string) => {
    const ex = EXAMPLES.find((e) => e.id === id)!;
    loadCss(ex.css, { exampleId: ex.id, toast: `Exemplo "${ex.name}" carregado` });
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <Button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
        <Sparkles className="size-4 text-violet-400" />
        Carregar exemplo
        <motion.span animate={{ rotate: open ? 180 : 0 }}>
          <ChevronDown className="size-3.5 text-muted" />
        </motion.span>
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 6, scale: 0.97, filter: "blur(4px)" }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className="glass-strong highlight absolute bottom-full left-0 z-50 mb-2 w-64 origin-bottom-left rounded-2xl p-1.5 sm:top-full sm:bottom-auto sm:mt-2 sm:mb-0 sm:origin-top-left"
          >
            {EXAMPLES.map((ex, i) => (
              <motion.button
                key={ex.id}
                role="menuitem"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.025 }}
                onClick={() => pick(ex.id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-fg/[0.06] ${exampleId === ex.id ? "text-fg" : "text-muted hover:text-fg"}`}
              >
                <span className="grid size-7 place-items-center rounded-lg text-white shadow-md transition-transform group-hover:scale-110" style={{ background: `linear-gradient(135deg, ${ex.accent[0]}, ${ex.accent[1]})` }}>
                  <ExampleGlyph icon={ex.icon} className="size-3.5" />
                </span>
                {ex.name}
                {exampleId === ex.id && <Check className="ml-auto size-3.5 text-violet-400" />}
              </motion.button>
            ))}
            <div className="my-1 h-px bg-line" />
            <button
              onClick={() => pick(EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)].id)}
              className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm text-muted transition-colors hover:bg-fg/[0.06] hover:text-fg"
            >
              <span className="grid size-7 place-items-center rounded-lg bg-fg/[0.06]">
                <Shuffle className="size-3.5" />
              </span>
              Exemplo aleatório
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ActionBar() {
  const { converting, forceConvert, copyClasses, clear, share, setExportOpen, display } = useConverter();
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const flash = (set: (v: boolean) => void) => {
    set(true);
    setTimeout(() => set(false), 1600);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button id="convert-btn" variant="primary" size="lg" onClick={forceConvert} disabled={converting} className="min-w-44">
        <AnimatePresence mode="wait" initial={false}>
          {converting ? (
            <motion.span key="l" className="inline-flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <Loader2 className="size-4 animate-spin" />
              Costurando…
            </motion.span>
          ) : (
            <motion.span key="c" className="inline-flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <Wand2 className="size-4" />
              Converter
              <span className="hidden items-center gap-0.5 rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold sm:inline-flex">Ctrl ↵</span>
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
      <Button
        size="lg"
        onClick={() => {
          copyClasses();
          if (display.rules.length) flash(setCopied);
        }}
        title="Copiar classes (Ctrl+Shift+C)"
      >
        <CopyIcon copied={copied} />
        Copiar
      </Button>
      <Button size="lg" onClick={() => setExportOpen(true)}>
        <Code2 className="size-4 text-cyan-400" />
        Exportar React
      </Button>
      <ExampleMenu />
      <Button
        size="lg"
        onClick={() => {
          share();
          flash(setShared);
        }}
      >
        {shared ? <Check className="size-4 text-emerald-400" /> : <Link2 className="size-4 text-blue-400" />}
        Compartilhar
      </Button>
      <Button size="lg" variant="ghost" onClick={clear}>
        <Trash2 className="size-4" />
        Limpar
      </Button>
      <div className="ml-auto hidden items-center gap-1.5 text-xs text-subtle xl:flex">
        <Kbd>Ctrl</Kbd>
        <Kbd>⇧</Kbd>
        <Kbd>C</Kbd>
        <span>copiar</span>
      </div>
    </div>
  );
}
