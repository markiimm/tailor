"use client";

import confetti from "canvas-confetti";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { convert, formatClasses, plainClasses, type ConvertOptions, type ConvertResult } from "@/lib/converter";
import { DEFAULT_EXAMPLE, EXAMPLES } from "@/lib/examples";
import { applyTailwind, buildMarkup, componentName, formatHtml, toReactComponent } from "@/lib/markup";
import {
  bumpLocalConversions,
  copyText,
  decodeShare,
  encodeShare,
  HISTORY_LIMIT,
  loadHistory,
  loadOptions,
  saveHistory,
  saveOptions,
  type HistoryItem,
} from "@/lib/storage";
import { useToast } from "@/components/providers/ToastProvider";

export type OutputView = "classes" | "html" | "jsx";

interface RevealTarget {
  revealLineInCenter: (line: number) => void;
  setPosition: (pos: { lineNumber: number; column: number }) => void;
  focus: () => void;
}

interface ConverterCtx {
  css: string;
  setCss: (css: string) => void;
  options: ConvertOptions;
  setOption: <K extends keyof ConvertOptions>(key: K, value: ConvertOptions[K]) => void;
  result: ConvertResult;
  /** Último resultado válido (mantido enquanto há erro de sintaxe) */
  display: ConvertResult;
  exampleId?: string;
  loadCss: (css: string, opts?: { exampleId?: string; toast?: string; scroll?: boolean }) => void;
  clear: () => void;
  converting: boolean;
  forceConvert: () => void;
  /** Conversão automática enquanto digita */
  live: boolean;
  setLive: (v: boolean) => void;
  /** Há alterações no editor ainda não convertidas (modo manual) */
  stale: boolean;
  /** CSS efetivamente convertido (usado pela pré-visualização) */
  convertedCss: string;
  pasteFromClipboard: () => void;
  pulse: number;
  loadKey: number;
  outputView: OutputView;
  setOutputView: (v: OutputView) => void;
  outputText: string;
  outputLanguage: string;
  copyOutput: () => void;
  copyClasses: () => void;
  share: () => void;
  markup: Markup;
  jsx: string;
  componentName: string;
  exportOpen: boolean;
  setExportOpen: (v: boolean) => void;
  history: HistoryItem[];
  restoreHistory: (item: HistoryItem) => void;
  removeHistory: (id: string) => void;
  clearHistory: () => void;
  registerEditor: (editor: RevealTarget | null) => void;
  revealLine: (line: number, column?: number) => void;
  sessionConversions: number;
}

export interface Markup {
  /** HTML com as classes originais */
  original: string;
  /** HTML com Tailwind para a pré-visualização (sempre v4, sem prefixo) */
  tailwind: string;
  rootClass: string;
  /** HTML com Tailwind para exportação (com prefixo, se houver) */
  exportHtml: string;
  exportRoot: string;
}

const Ctx = createContext<ConverterCtx | null>(null);

export const useConverter = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useConverter precisa estar dentro de <ConverterProvider>");
  return c;
};

const uid = () => Math.random().toString(36).slice(2, 10);

function burst(el: HTMLElement | null) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el?.getBoundingClientRect();
  const origin = r
    ? { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight }
    : { x: 0.5, y: 0.6 };
  const colors = ["#3b82f6", "#8b5cf6", "#22d3ee", "#a78bfa", "#ffffff"];
  confetti({ particleCount: 70, spread: 70, startVelocity: 32, gravity: 0.9, scalar: 0.8, ticks: 160, origin, colors, disableForReducedMotion: true, zIndex: 200 });
  confetti({ particleCount: 25, spread: 120, startVelocity: 18, scalar: 0.5, shapes: ["circle"], origin, colors, zIndex: 200 });
}

export function ConverterProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [css, setCssState] = useState(DEFAULT_EXAMPLE.css);
  const [debouncedCss, setDebouncedCss] = useState(DEFAULT_EXAMPLE.css);
  const [options, setOptions] = useState<ConvertOptions>(() => ({
    version: 4,
    valueMode: "arbitrary",
    colorMode: "palette",
    prefix: "",
    optimize: true,
    important: true,
  }));
  const [exampleId, setExampleId] = useState<string | undefined>(DEFAULT_EXAMPLE.id);
  const [converting, setConverting] = useState(false);
  const [live, setLiveState] = useState(true);
  const [pulse, setPulse] = useState(0);
  const [loadKey, setLoadKey] = useState(0);
  const [outputView, setOutputView] = useState<OutputView>("classes");
  const [exportOpen, setExportOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [sessionConversions, setSessionConversions] = useState(0);
  const editorRef = useRef<RevealTarget | null>(null);
  const lastGood = useRef<ConvertResult | null>(null);
  const lastAutoSave = useRef(0);
  const lastAutoSaveId = useRef("");

  /* ----------------------------- inicialização ----------------------------- */
  useEffect(() => {
    setMounted(true);
    setHistory(loadHistory());
    try {
      if (localStorage.getItem("tailor:live") === "0") setLiveState(false);
    } catch {}
    const shared = decodeShare(window.location.hash);
    if (shared) {
      setOptions(shared.options);
      setCssState(shared.css);
      setDebouncedCss(shared.css);
      setExampleId(shared.exampleId);
      setLoadKey((k) => k + 1);
      toast({ title: "Conversão compartilhada carregada", description: "O CSS do link foi aberto no editor.", variant: "info" });
    } else {
      setOptions(loadOptions());
    }
  }, [toast]);

  useEffect(() => {
    if (mounted) saveOptions(options);
  }, [options, mounted]);

  /* --------------------------- conversão em tempo real --------------------------- */
  useEffect(() => {
    if (!live || css === debouncedCss) return;
    const id = setTimeout(() => setDebouncedCss(css), 110);
    return () => clearTimeout(id);
  }, [css, debouncedCss, live]);

  const result = useMemo(() => convert(debouncedCss, options), [debouncedCss, options]);
  if (!result.error) lastGood.current = result;
  const display = result.error && lastGood.current ? lastGood.current : result;

  // A pré-visualização roda com o Tailwind v4 local: gera as classes equivalentes em v4, sem prefixo
  const previewRules = useMemo(
    () => (options.prefix || options.version !== 4 ? convert(debouncedCss, { ...options, prefix: "", version: 4 }).rules : display.rules),
    [debouncedCss, options, display.rules],
  );

  /* ------------------------------- marcação ------------------------------- */
  const markup = useMemo(() => {
    const example = EXAMPLES.find((e) => e.id === exampleId);
    const matches = example && display.rules.some((r) => r.key && example.html.includes(r.key));
    const original = matches ? example.html : buildMarkup(display.rules);
    if (!mounted) return { original, tailwind: "", rootClass: "", exportHtml: "", exportRoot: "" };
    const exportMarkup = applyTailwind(original, display.rules);
    const preview = previewRules === display.rules ? exportMarkup : applyTailwind(original, previewRules);
    return { original, tailwind: preview.html, rootClass: preview.rootClass, exportHtml: exportMarkup.html, exportRoot: exportMarkup.rootClass };
  }, [exampleId, display.rules, mounted, previewRules]);

  const compName = useMemo(() => componentName(display.rules), [display.rules]);
  const jsx = useMemo(() => {
    if (!mounted) return "";
    return toReactComponent(markup.exportHtml, markup.exportRoot, compName);
  }, [markup, mounted, compName]);

  const htmlOut = useMemo(() => {
    const inner = formatHtml(markup.exportHtml);
    if (!markup.exportRoot) return inner + "\n";
    return `<div class="${markup.exportRoot}">\n${inner.split("\n").map((l) => `  ${l}`).join("\n")}\n</div>\n`;
  }, [markup]);

  const outputText = useMemo(() => {
    if (!display.rules.length) return result.error ? "" : "/* As classes Tailwind aparecem aqui enquanto você digita ✨ */\n";
    if (outputView === "html") return htmlOut;
    if (outputView === "jsx") return jsx;
    return formatClasses(display.rules);
  }, [display.rules, outputView, htmlOut, jsx, result.error]);

  const outputLanguage = outputView === "classes" ? "tailwind" : outputView === "html" ? "html" : "typescript";

  /* -------------------------------- histórico -------------------------------- */
  const pushHistory = useCallback(
    (auto: boolean) => {
      if (!debouncedCss.trim() || result.error || !result.classCount) return;
      setHistory((prev) => {
        if (prev.some((p) => p.css === debouncedCss)) {
          if (prev[0]?.css === debouncedCss) return prev;
          const existing = prev.find((p) => p.css === debouncedCss)!;
          const next = [{ ...existing, createdAt: Date.now() }, ...prev.filter((p) => p.id !== existing.id)];
          saveHistory(next);
          return next;
        }
        const item: HistoryItem = {
          id: uid(),
          css: debouncedCss,
          title: result.rules[0]?.selector ?? "CSS",
          classCount: result.classCount,
          createdAt: Date.now(),
          exampleId,
        };
        const replaceTop = auto && prev[0] && Date.now() - lastAutoSave.current < 20000 && prev[0].id === lastAutoSaveId.current;
        const next = (replaceTop ? [item, ...prev.slice(1)] : [item, ...prev]).slice(0, HISTORY_LIMIT);
        if (auto) {
          lastAutoSave.current = Date.now();
          lastAutoSaveId.current = item.id;
        } else lastAutoSaveId.current = "";
        saveHistory(next);
        return next;
      });
      bumpLocalConversions(result.classCount);
      setSessionConversions((n) => n + result.classCount);
    },
    [debouncedCss, result, exampleId],
  );

  useEffect(() => {
    if (!mounted) return;
    const id = setTimeout(() => pushHistory(true), 2500);
    return () => clearTimeout(id);
  }, [debouncedCss, options, mounted, pushHistory]);

  /* --------------------------------- ações --------------------------------- */
  const setCss = useCallback((v: string) => setCssState(v), []);

  const setLive = useCallback(
    (v: boolean) => {
      setLiveState(v);
      try {
        localStorage.setItem("tailor:live", v ? "1" : "0");
      } catch {}
      if (v) setDebouncedCss(css);
      toast({
        title: v ? "Tempo real ativado" : "Modo manual",
        description: v ? "As classes são atualizadas enquanto você digita." : "Clique em Converter (ou Ctrl+Enter) para atualizar.",
        variant: "info",
      });
    },
    [css, toast],
  );

  const setOption = useCallback(<K extends keyof ConvertOptions>(key: K, value: ConvertOptions[K]) => {
    setOptions((o) => ({ ...o, [key]: value }));
  }, []);

  const loadCss = useCallback<ConverterCtx["loadCss"]>(
    (next, opts = {}) => {
      setCssState(next);
      setDebouncedCss(next);
      setExampleId(opts.exampleId);
      setLoadKey((k) => k + 1);
      setPulse((p) => p + 1);
      if (opts.toast) toast({ title: opts.toast, variant: "info" });
      if (opts.scroll) document.getElementById("converter")?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [toast],
  );

  const pasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast({ title: "Área de transferência vazia", description: "Copie algum CSS e tente de novo.", variant: "error" });
        return;
      }
      loadCss(text, { toast: "CSS colado no editor" });
    } catch {
      toast({ title: "Sem acesso à área de transferência", description: "Clique no editor e use Ctrl+V.", variant: "error" });
    }
  }, [loadCss, toast]);

  const clear = useCallback(() => {
    setCssState("");
    setDebouncedCss("");
    setExampleId(undefined);
    setLoadKey((k) => k + 1);
    toast({ title: "Editor limpo", description: "Cole ou digite seu CSS para começar.", variant: "info" });
  }, [toast]);

  const convertingRef = useRef(false);
  const forceConvert = useCallback(() => {
    if (convertingRef.current) return;
    convertingRef.current = true;
    setDebouncedCss(css);
    setConverting(true);
    setTimeout(() => {
      setConverting(false);
      convertingRef.current = false;
      setPulse((p) => p + 1);
      const r = convert(css, options);
      if (r.error) {
        toast({ title: "Erro de sintaxe", description: `Linha ${r.error.line ?? "?"}: ${r.error.message}`, variant: "error" });
        return;
      }
      burst(document.getElementById("convert-btn"));
      pushHistory(false);
      toast({
        title: `${r.classCount} classes geradas`,
        description: `${r.convertedCount} de ${r.declarationCount} declarações convertidas em ${r.time.toFixed(1)}ms`,
      });
    }, 520);
  }, [css, options, toast, pushHistory]);

  const copyClasses = useCallback(async () => {
    if (!display.rules.length) {
      toast({ title: "Nada para copiar", description: "Escreva algum CSS primeiro.", variant: "error" });
      return;
    }
    await copyText(plainClasses(display.rules));
    pushHistory(false);
    toast({ title: "Classes copiadas!", description: `${display.classCount} classes na área de transferência` });
  }, [display, toast, pushHistory]);

  const copyOutput = useCallback(async () => {
    if (outputView === "classes") return copyClasses();
    await copyText(outputText);
    toast({ title: outputView === "jsx" ? "Componente React copiado!" : "HTML copiado!" });
  }, [outputView, outputText, copyClasses, toast]);

  const share = useCallback(async () => {
    const hash = `s=${encodeShare(css, options, exampleId)}`;
    const url = `${window.location.origin}${window.location.pathname}#${hash}`;
    window.history.replaceState(null, "", `#${hash}`);
    await copyText(url);
    pushHistory(false);
    toast({ title: "Link copiado!", description: "Qualquer pessoa com o link verá este CSS e o resultado." });
  }, [css, options, exampleId, toast, pushHistory]);

  const restoreHistory = useCallback(
    (item: HistoryItem) => loadCss(item.css, { exampleId: item.exampleId, toast: "Conversão restaurada", scroll: true }),
    [loadCss],
  );
  const removeHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveHistory(next);
      return next;
    });
  }, []);
  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
    toast({ title: "Histórico limpo", variant: "info" });
  }, [toast]);

  const registerEditor = useCallback((e: RevealTarget | null) => {
    editorRef.current = e;
  }, []);
  const revealLine = useCallback((line: number, column = 1) => {
    const ed = editorRef.current;
    if (!ed) return;
    document.getElementById("converter")?.scrollIntoView({ behavior: "smooth", block: "start" });
    ed.revealLineInCenter(line);
    ed.setPosition({ lineNumber: line, column });
    ed.focus();
  }, []);

  /* ------------------------------ atalhos globais ------------------------------ */
  const actions = useRef({ forceConvert, copyClasses });
  actions.current = { forceConvert, copyClasses };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "Enter") {
        e.preventDefault();
        actions.current.forceConvert();
      } else if (mod && e.shiftKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        actions.current.copyClasses();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value: ConverterCtx = {
    css,
    setCss,
    options,
    setOption,
    result,
    display,
    exampleId,
    loadCss,
    clear,
    converting,
    forceConvert,
    live,
    setLive,
    stale: css !== debouncedCss && !live,
    convertedCss: debouncedCss,
    pasteFromClipboard,
    pulse,
    loadKey,
    outputView,
    setOutputView,
    outputText,
    outputLanguage,
    copyOutput,
    copyClasses,
    share,
    markup,
    jsx,
    componentName: compName,
    exportOpen,
    setExportOpen,
    history,
    restoreHistory,
    removeHistory,
    clearHistory,
    registerEditor,
    revealLine,
    sessionConversions,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

