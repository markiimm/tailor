"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Braces, Wind } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge, Kbd, Segmented } from "@/components/ui/controls";
import { SUPPORTED_PROPERTY_COUNT } from "@/lib/converter";
import { ActionBar, CopyIcon } from "./ActionBar";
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

function OutputPanel() {
  const { outputView, setOutputView, outputText, outputLanguage, copyOutput, pulse, display, result } = useConverter();
  const [copied, setCopied] = useState(false);
  return (
    <EditorPanel
      floatDelay={1.2}
      glow="violet"
      icon={<Wind className="size-3.5 text-cyan-400" />}
      title={<span className="truncate">tailwind</span>}
      actions={
        <>
          <Segmented<OutputView>
            layoutId="seg-output"
            value={outputView}
            onChange={setOutputView}
            options={[
              { value: "classes", label: "Classes" },
              { value: "html", label: "HTML" },
              { value: "jsx", label: "JSX" },
            ]}
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label="Copiar saída"
            onClick={() => {
              copyOutput();
              if (display.rules.length) {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }
            }}
          >
            <CopyIcon copied={copied} />
          </Button>
        </>
      }
    >
      <Sweep k={pulse} />
      {result.error && <div className="pointer-events-none absolute inset-0 z-10 bg-rose-500/[0.03] ring-1 ring-rose-500/20 ring-inset" />}
      <CodeEditor value={outputText} language={outputLanguage} path={`output.${outputView}`} readOnly wordWrap ariaLabel="Resultado Tailwind" />
    </EditorPanel>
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
    <EditorPanel
      icon={<Braces className="size-3.5 text-blue-400" />}
      title={<span className="truncate">input.css</span>}
      actions={<span className="hidden text-[11px] text-subtle sm:inline">{css.split("\n").length} linhas</span>}
    >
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
