"use client";

import Editor, { loader, type Monaco, type OnMount } from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { setupMonaco } from "./monaco-setup";

// Monaco servido pelo próprio domínio (copiado no build) — sem dependência de CDN e disponível offline
if (typeof window !== "undefined") loader.config({ paths: { vs: `${window.location.origin}/monaco/vs` } });

type EditorInstance = Parameters<OnMount>[0];

export interface EditorMarker {
  line: number;
  column?: number;
  message: string;
  severity: "warning" | "error";
}

interface CodeEditorProps {
  value: string;
  onChange?: (v: string) => void;
  language: string;
  path: string;
  readOnly?: boolean;
  markers?: EditorMarker[];
  onReady?: (editor: EditorInstance, monaco: Monaco) => void;
  wordWrap?: boolean;
  ariaLabel: string;
}

function Skeleton() {
  const widths = [62, 78, 40, 85, 55, 70, 34, 66, 48, 80, 58];
  return (
    <div className="flex size-full flex-col gap-3 px-5 py-5" aria-hidden>
      {widths.map((w, i) => (
        <div key={i} className="flex items-center gap-4">
          <span className="h-2.5 w-4 rounded bg-fg/[0.05]" />
          <span
            className="relative h-2.5 overflow-hidden rounded bg-fg/[0.06]"
            style={{ width: `${w}%`, marginLeft: i % 4 === 0 ? 0 : 20 }}
          >
            <span className="absolute inset-y-0 left-0 w-1/2 animate-shimmer bg-linear-to-r from-transparent via-fg/[0.08] to-transparent" />
          </span>
        </div>
      ))}
    </div>
  );
}

export function CodeEditor({ value, onChange, language, path, readOnly, markers, onReady, wordWrap, ariaLabel }: CodeEditorProps) {
  const { theme } = useTheme();
  const editorRef = useRef<EditorInstance | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const [ready, setReady] = useState(false);
  const [font, setFont] = useState("ui-monospace, SFMono-Regular, Menlo, monospace");

  useEffect(() => {
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim();
    if (mono) setFont(`${mono}, ui-monospace, SFMono-Regular, Menlo, monospace`);
  }, []);

  useEffect(() => {
    const monaco = monacoRef.current;
    const model = editorRef.current?.getModel();
    if (!ready || !monaco || !model) return;
    monaco.editor.setModelMarkers(
      model,
      "tailor",
      (markers ?? []).map((m) => {
        const lineLength = model.getLineMaxColumn(Math.min(m.line, model.getLineCount()));
        return {
          startLineNumber: m.line,
          endLineNumber: m.line,
          startColumn: m.column ?? 1,
          endColumn: lineLength,
          message: m.message,
          severity: m.severity === "error" ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
          source: "Tailor",
        };
      }),
    );
  }, [markers, ready, value]);

  return (
    <Editor
      value={value}
      path={path}
      language={language}
      theme={theme === "dark" ? "tailor-dark" : "tailor-light"}
      beforeMount={setupMonaco}
      onMount={(editor, monaco) => {
        editorRef.current = editor;
        monacoRef.current = monaco;
        setReady(true);
        onReady?.(editor, monaco);
      }}
      onChange={(v) => onChange?.(v ?? "")}
      loading={<Skeleton />}
      options={{
        readOnly,
        ariaLabel,
        domReadOnly: readOnly,
        fontFamily: font,
        fontSize: 13.5,
        lineHeight: 22,
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        renderLineHighlight: readOnly ? "none" : "line",
        padding: { top: 18, bottom: 18 },
        smoothScrolling: true,
        cursorBlinking: "smooth",
        cursorSmoothCaretAnimation: "on",
        cursorWidth: 2,
        bracketPairColorization: { enabled: true },
        guides: { indentation: true, bracketPairs: false },
        automaticLayout: true,
        wordWrap: wordWrap ? "on" : "off",
        tabSize: 2,
        lineNumbersMinChars: 3,
        glyphMargin: false,
        folding: !readOnly,
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8, useShadows: false },
        stickyScroll: { enabled: false },
        contextmenu: !readOnly,
        quickSuggestions: !readOnly,
        unicodeHighlight: { ambiguousCharacters: false },
        fixedOverflowWidgets: true,
      }}
    />
  );
}
