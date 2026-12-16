"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ClipboardPaste, Code2, Copy, Link2, Loader2, Shuffle, Sparkles, Trash2, Wand2 } from "lucide-react";
import { forwardRef, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { EXAMPLES } from "@/lib/examples";
import { useConverter } from "./ConverterProvider";
import { ExampleGlyph } from "./ExampleGlyph";

const ICON_SWAP = {
  initial: { scale: 0.5, opacity: 0, filter: "blur(4px)" },
  animate: { scale: 1, opacity: 1, filter: "blur(0px)" },
  exit: { scale: 0.5, opacity: 0, filter: "blur(4px)" },
  transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] as const },
};

export function CopyIcon({ copied, className = "size-4" }: { copied: boolean; className?: string }) {
  return (
    <span className={`relative grid place-items-center ${className}`}>
      {/* Troca de ícone em crossfade (sem scale(0) e sem esperar a saída): rápida e interrompível. */}
      <AnimatePresence initial={false}>
        {copied ? (
          <motion.span key="c" className="absolute inset-0 grid place-items-center" {...ICON_SWAP}>
            <Check className={`${className} text-emerald-400`} />
          </motion.span>
        ) : (
          <motion.span key="i" className="absolute inset-0 grid place-items-center" {...ICON_SWAP}>
            <Copy className={className} />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/** Botão compacto usado nos cabeçalhos dos editores: ícone + rótulo (rótulo some no mobile). */
export const PanelAction = forwardRef<
  HTMLButtonElement,
  { icon: React.ReactNode; label: string; onClick: () => void; tone?: "default" | "danger"; active?: boolean; trailing?: React.ReactNode }
>(function PanelAction({ icon, label, onClick, tone = "default", active, trailing }, ref) {
  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.94 }}
      className={`inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs sm:h-8 sm:min-w-0 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-fg/40 ${
        tone === "danger" ? "text-muted hover:bg-rose-500/10 hover:text-rose-400" : active ? "bg-fg/[0.08] text-fg" : "text-muted hover:bg-fg/[0.06] hover:text-fg"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
      {trailing}
    </motion.button>
  );
});

export function ExampleMenu() {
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
      <Tooltip label="Carregar exemplo" description="Substitui o editor por um componente pronto (botão, card, modal…)" side="bottom">
        <PanelAction
          icon={<Sparkles className="size-3.5 text-fg/75" />}
          label="Exemplos"
          active={open}
          onClick={() => setOpen((o) => !o)}
          trailing={
            <motion.span animate={{ rotate: open ? 180 : 0 }} className="hidden sm:inline">
              <ChevronDown className="size-3" />
            </motion.span>
          }
        />
      </Tooltip>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, scale: 0.97, filter: "blur(4px)" }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className="glass-strong highlight absolute top-full right-0 z-50 mt-2 w-64 origin-top-right rounded-2xl p-1.5"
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
                <span className="grid size-7 place-items-center rounded-lg text-white shadow-md transition-transform group-hover:scale-110" style={{ background: "var(--tile)" }}>
                  <ExampleGlyph icon={ex.icon} className="size-3.5" />
                </span>
                {ex.name}
                {exampleId === ex.id && <Check className="ml-auto size-3.5 text-fg/75" />}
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

/** Ações da entrada (ficam no cabeçalho do editor de CSS). */
export function InputActions() {
  const { pasteFromClipboard, clear, css } = useConverter();
  return (
    <>
      <Tooltip label="Colar CSS" description="Substitui o editor pelo conteúdo da área de transferência" side="bottom">
        <PanelAction icon={<ClipboardPaste className="size-3.5" />} label="Colar" onClick={pasteFromClipboard} />
      </Tooltip>
      <ExampleMenu />
      {css.trim() && (
        <Tooltip label="Limpar editor" description="Apaga o CSS para começar do zero" side="bottom">
          <PanelAction icon={<Trash2 className="size-3.5" />} label="Limpar" tone="danger" onClick={clear} />
        </Tooltip>
      )}
    </>
  );
}

/** Interruptor "Tempo real" / "Manual". */
function LiveToggle() {
  const { live, setLive } = useConverter();
  return (
    <Tooltip
      label={live ? "Tempo real ligado" : "Modo manual"}
      description={live ? "As classes são geradas enquanto você digita. Desligue para converter só ao clicar." : "Edite à vontade e clique em Converter para atualizar o resultado."}
    >
      <button
        type="button"
        role="switch"
        aria-checked={live}
        onClick={() => setLive(!live)}
        className="glass flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl px-3 text-sm whitespace-nowrap sm:w-auto sm:gap-3 sm:px-4 outline-none transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-fg/40"
      >
        <span className="relative flex size-2.5">
          {live && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
          <span className={`relative inline-flex size-2.5 rounded-full ${live ? "bg-emerald-400" : "bg-subtle"}`} />
        </span>
        <span className="flex flex-col items-start leading-tight">
          <span className="font-medium text-fg">{live ? "Tempo real" : "Manual"}</span>
          <span className="hidden text-[10px] text-subtle sm:block">{live ? "converte ao digitar" : "converte ao clicar"}</span>
        </span>
        <span className={`relative ml-1 flex h-[20px] w-[34px] items-center rounded-full p-[3px] transition-colors ${live ? "bg-emerald-500/80" : "bg-fg/15"}`}>
          <motion.span layout transition={{ type: "spring", stiffness: 700, damping: 32 }} className={`size-3.5 rounded-full bg-white shadow ${live ? "ml-auto" : ""}`} />
        </span>
      </button>
    </Tooltip>
  );
}

export function ActionBar() {
  const { converting, forceConvert, copyClasses, share, setExportOpen, display, stale, live } = useConverter();
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const hasResult = display.rules.length > 0;

  const flash = (set: (v: boolean) => void) => {
    set(true);
    setTimeout(() => set(false), 1600);
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      {/* 1. Converter */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <Tooltip
          label={live ? "Converter agora" : stale ? "Converter alterações" : "Converter"}
          description={live ? "Já converte sozinho — use para forçar, salvar no histórico e comemorar." : "Gera as classes Tailwind a partir do CSS do editor."}
          keys={["Ctrl", "↵"]}
        >
          <Button id="convert-btn" variant="primary" size="lg" onClick={forceConvert} disabled={converting} className="relative w-full sm:w-auto sm:min-w-44">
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
                  <span className="hidden items-center rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold sm:inline-flex">Ctrl ↵</span>
                </motion.span>
              )}
            </AnimatePresence>
            {stale && !converting && (
              <span className="absolute -top-1 -right-1 flex size-3">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex size-3 rounded-full bg-amber-400 ring-2 ring-bg" />
              </span>
            )}
          </Button>
        </Tooltip>
        <LiveToggle />
      </div>

      {/* 2. Usar o resultado */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center lg:ml-auto">
        <span className="mr-1 hidden text-[11px] font-semibold tracking-[0.14em] text-subtle uppercase xl:inline">Usar resultado</span>
        <Tooltip className="col-span-2" label="Copiar classes" description="Copia as classes geradas para colar no seu HTML/JSX" keys={["Ctrl", "⇧", "C"]}>
          <Button
            size="lg"
            className="w-full sm:w-auto"
            disabled={!hasResult}
            onClick={() => {
              copyClasses();
              flash(setCopied);
            }}
          >
            <CopyIcon copied={copied} />
            Copiar classes
          </Button>
        </Tooltip>
        <Tooltip className="min-w-0" label="Exportar componente" description="Gera um componente React (.tsx) com o HTML e as classes — ou baixa como .txt">
          <Button size="lg" className="w-full sm:w-auto" disabled={!hasResult} onClick={() => setExportOpen(true)}>
            <Code2 className="size-4 text-fg/75" />
            <span className="sm:hidden">Exportar</span>
            <span className="hidden sm:inline">Exportar React</span>
          </Button>
        </Tooltip>
        <Tooltip className="min-w-0" label="Compartilhar" description="Copia um link com este CSS e as configurações — quem abrir vê o mesmo resultado">
          <Button
            size="lg"
            className="w-full sm:w-auto"
            disabled={!hasResult}
            onClick={() => {
              share();
              flash(setShared);
            }}
          >
            {shared ? <Check className="size-4 text-emerald-400" /> : <Link2 className="size-4 text-fg/75" />}
            Compartilhar
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}
