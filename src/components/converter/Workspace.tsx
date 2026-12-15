"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Braces, ClipboardPaste, Sparkles, Wand2, Wind } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { EXAMPLES } from "@/lib/examples";
import { Badge, Kbd, Segmented } from "@/components/ui/controls";
import { SUPPORTED_PROPERTY_COUNT } from "@/lib/converter";
import { ActionBar, CopyIcon, InputActions, PanelAction } from "./ActionBar";
import { CodeEditor, type EditorMarker } from "./CodeEditor";
import { useConverter, type OutputView } from "./ConverterProvider";
import { EditorPanel } from "./EditorPanel";
import { ExportModal } from "./ExportModal";
import { SettingsBar } from "./SettingsBar";
import { StatusPanel } from "./StatusPanel";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring" as const, stiffness: 120, damping: 20 } },
};

/** Faixa de luz que atravessa o painel quando o resultado muda. */
function Sweep({ k }: { k: number }) {
  return (
    <AnimatePresence>
      {k > 0 && (
        <motion.div
          key={k}
          aria-hidden
          initial={{ x: "-100%", opacity: 0 }}
          animate={{ x: "100%", opacity: [0, 1, 0] }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          className="pointer-events-none absolute inset-0 z-10 bg-linear-to-r from-transparent via-violet-500/15 to-transparent"
        />
      )}
    </AnimatePresence>
  );
}

/** Rótulo de etapa nos cabeçalhos: "1 · Seu CSS" → "2 · Tailwind" */
function StepTitle({ n, label, hint }: { n: number; label: string; hint: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className="grid size-5 shrink-0 place-items-center rounded-md bg-linear-to-br from-blue-500 to-violet-500 text-[10px] font-bold text-white shadow-[0_0_12px_-2px_rgba(139,92,246,0.7)]">{n}</span>
      <span className="truncate font-semibold text-fg">{label}</span>
      <span className="hidden truncate font-mono text-[11px] font-normal text-subtle md:inline">{hint}</span>
    </span>
  );
}

function OutputPanel() {
  const { outputView, setOutputView, outputText, outputLanguage, copyOutput, pulse, display, result, stale, forceConvert } = useConverter();
  const [copied, setCopied] = useState(false);
  const copyLabel = outputView === "classes" ? "Copiar" : outputView === "html" ? "Copiar HTML" : "Copiar JSX";
  return (
    <EditorPanel
      floatDelay={1.2}
      glow="violet"
      icon={<Wind className="size-3.5 text-cyan-400" />}
      title={<StepTitle n={2} label="Tailwind" hint="resultado" />}
      actions={
        <>
          <Segmented<OutputView>
            layoutId="seg-output"
            value={outputView}
            onChange={setOutputView}
            options={[
              { value: "classes", label: "Classes", title: "Só as classes, agrupadas por seletor" },
              { value: "html", label: "HTML", title: "HTML pronto com as classes aplicadas" },
              { value: "jsx", label: "JSX", title: "Componente React com className" },
            ]}
          />
          <Tooltip label={copyLabel} description="Copia exatamente o que está nesta aba" side="bottom">
            <PanelAction
              icon={<CopyIcon copied={copied} className="size-3.5" />}
              label="Copiar"
              onClick={() => {
                copyOutput();
                if (display.rules.length) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }
              }}
            />
          </Tooltip>
        </>
      }
    >
      <Sweep k={pulse} />
      {result.error && <div className="pointer-events-none absolute inset-0 z-10 bg-rose-500/[0.03] ring-1 ring-rose-500/20 ring-inset" />}
      <AnimatePresence>
        {stale && (
          <motion.button
            type="button"
            onClick={forceConvert}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute top-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full whitespace-nowrap border border-amber-400/30 bg-amber-400/10 px-3.5 py-1.5 text-xs font-medium text-amber-500 backdrop-blur-md transition-colors hover:bg-amber-400/20 dark:text-amber-300"
          >
            <span className="size-1.5 animate-pulse rounded-full bg-amber-400" />
            Alterações pendentes · Converter
            <Wand2 className="size-3.5" />
          </motion.button>
        )}
      </AnimatePresence>
      <div className={`size-full transition-opacity duration-300 ${stale ? "opacity-50" : ""}`}>
        <CodeEditor value={outputText} language={outputLanguage} path={`output.${outputView}`} readOnly wordWrap ariaLabel="Resultado Tailwind" />
      </div>
    </EditorPanel>
  );
}

/** Estado vazio: convida a colar, digitar ou carregar um exemplo. */
function EmptyInput() {
  const { pasteFromClipboard, loadCss } = useConverter();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="pointer-events-none absolute inset-0 z-10 grid place-items-center p-6"
    >
      <div className="flex max-w-xs flex-col items-center text-center">
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="grid size-14 place-items-center rounded-2xl bg-linear-to-br from-blue-500/20 to-violet-500/20 ring-1 ring-violet-500/30"
        >
          <Braces className="size-6 text-violet-400" />
        </motion.div>
        <p className="mt-4 font-semibold text-fg">Comece colando seu CSS</p>
        <p className="mt-1 text-sm text-muted">Ou clique aqui e digite — as classes aparecem ao lado na hora.</p>
        <div className="pointer-events-auto mt-5 flex flex-wrap justify-center gap-2">
          <Button size="sm" variant="primary" onClick={pasteFromClipboard}>
            <ClipboardPaste className="size-3.5" />
            Colar CSS
          </Button>
          <Button size="sm" onClick={() => loadCss(EXAMPLES[1].css, { exampleId: EXAMPLES[1].id, toast: `Exemplo "${EXAMPLES[1].name}" carregado` })}>
            <Sparkles className="size-3.5 text-violet-400" />
            Usar um exemplo
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function InputPanel() {
  const { css, setCss, result, loadKey, registerEditor, forceConvert, copyClasses } = useConverter();
  const actions = useRef({ forceConvert, copyClasses });
  actions.current = { forceConvert, copyClasses };

  const markers = useMemo<EditorMarker[]>(() => {
    const m: EditorMarker[] = result.unsupported
      .filter((u) => u.line)
      .map((u) => ({
        line: u.line!,
        column: u.column,
        severity: "warning",
        message: `${u.reason}${u.fallback ? `\nFallback: ${u.fallback}` : ""}`,
      }));
    if (result.error?.line) m.push({ line: result.error.line, column: result.error.column, severity: "error", message: result.error.message });
    return m;
  }, [result]);

  return (
    <EditorPanel icon={<Braces className="size-3.5 text-blue-400" />} title={<StepTitle n={1} label="Seu CSS" hint="input.css" />} actions={<InputActions />}>
      <AnimatePresence>
        {loadKey > 0 && (
          <motion.div
            key={loadKey}
            aria-hidden
            initial={{ opacity: 1, backdropFilter: "blur(8px)" }}
            animate={{ opacity: 0, backdropFilter: "blur(0px)" }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 z-10 bg-linear-to-b from-blue-500/10 to-transparent"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>{!css.trim() && <EmptyInput />}</AnimatePresence>
      <CodeEditor
        value={css}
        onChange={setCss}
        language="css"
        path="input.css"
        markers={markers}
        ariaLabel="Editor de CSS"
        onReady={(editor, monaco) => {
          registerEditor(editor);
          editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => actions.current.forceConvert());
          editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyC, () => actions.current.copyClasses());
        }}
      />
    </EditorPanel>
  );
}

export function Workspace() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const headY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const headOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  return (
    <section ref={ref} id="converter" className="relative mx-auto max-w-7xl px-4 pt-32 pb-20 sm:px-6 sm:pt-40">
      <motion.div style={{ y: headY, opacity: headOpacity }} variants={container} initial="hidden" animate="show" className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <motion.div variants={item}>
          <a href="#como-funciona" className="group">
            <Badge className="glass gap-2 py-1.5 pr-3 pl-1.5 transition-colors group-hover:border-line-strong">
              <span className="rounded-full bg-linear-to-r from-blue-500 to-violet-500 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">Novo</span>
              Tailwind v4 + {SUPPORTED_PROPERTY_COUNT} propriedades CSS
              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
            </Badge>
          </a>
        </motion.div>
        <motion.h1 variants={item} className="mt-7 text-5xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-6xl md:text-7xl">
          <span className="text-shine">CSS em Tailwind,</span>
          <br />
          <span className="text-gradient">sob medida.</span>
        </motion.h1>
        <motion.p variants={item} className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-muted sm:text-lg">
          Cole seu CSS e receba classes Tailwind otimizadas em tempo real. Nesting, media queries, pseudo-estados e cores — convertidos com precisão de alfaiate.
        </motion.p>
        <motion.div variants={item} className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-subtle">
          <span className="flex items-center gap-1.5">
            <Kbd>Ctrl</Kbd>
            <Kbd>↵</Kbd> converter
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Ctrl</Kbd>
            <Kbd>⇧</Kbd>
            <Kbd>C</Kbd> copiar classes
          </span>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, type: "spring", stiffness: 80, damping: 18 }}
        className="mt-14 flex flex-col gap-4"
      >
        <SettingsBar />
        <div className="grid gap-4 lg:grid-cols-2">
          <InputPanel />
          <OutputPanel />
        </div>
        <ActionBar />
        <StatusPanel />
      </motion.div>
      <ExportModal />
    </section>
  );
}
