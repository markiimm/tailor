import type { Monaco } from "@monaco-editor/react";

let done = false;

/** Registra a linguagem "tailwind" (tokens de classes) e os temas do Tailor. */
export function setupMonaco(monaco: Monaco) {
  if (done) return;
  done = true;

  monaco.languages.register({ id: "tailwind" });
  monaco.languages.setMonarchTokensProvider("tailwind", {
    tokenizer: {
      root: [
        [/\/\*/, "comment", "@comment"],
        [/\s+/, "white"],
        [/\[[^\]\s]*\]/, "arbitrary"],
        [/\([^)\s]*\)/, "arbitrary"],
        [/[a-z0-9@[\]-]+:(?=\S)/, "variant"],
        [/!/, "important"],
        [/\/\[?[\d.]+\]?/, "opacity"],
        [/-?\d+(\.\d+)?(\/\d+)?/, "number"],
        [/-?[a-z]+(?:-[a-z]+)*/, "utility"],
        [/-/, "delimiter"],
        [/:/, "delimiter"],
        [/./, "text"],
      ],
      comment: [
        [/\*\//, "comment", "@pop"],
        [/./, "comment"],
      ],
    },
  });

  const shared = [
    { token: "comment", fontStyle: "italic" },
    { token: "important", fontStyle: "bold" },
  ];

  monaco.editor.defineTheme("tailor-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      ...shared,
      { token: "comment", foreground: "5c5c6b", fontStyle: "italic" },
      { token: "variant", foreground: "c084fc" },
      { token: "utility", foreground: "7dd3fc" },
      { token: "number", foreground: "a5b4fc" },
      { token: "opacity", foreground: "f0abfc" },
      { token: "arbitrary", foreground: "fdba74" },
      { token: "important", foreground: "fb7185" },
      { token: "delimiter", foreground: "7dd3fc" },
      { token: "tag.css", foreground: "7dd3fc" },
      { token: "attribute.name.css", foreground: "93c5fd" },
      { token: "attribute.value.css", foreground: "fdba74" },
      { token: "attribute.value.number.css", foreground: "a5b4fc" },
      { token: "attribute.value.unit.css", foreground: "c4b5fd" },
      { token: "attribute.value.hex.css", foreground: "f9a8d4" },
      { token: "keyword.css", foreground: "c084fc" },
      { token: "delimiter.css", foreground: "71717a" },
      { token: "delimiter.bracket.css", foreground: "a1a1aa" },
      { token: "tag", foreground: "7dd3fc" },
      { token: "attribute.name", foreground: "c4b5fd" },
      { token: "attribute.value", foreground: "fdba74" },
      { token: "string", foreground: "fdba74" },
      { token: "keyword", foreground: "c084fc" },
      { token: "identifier", foreground: "e4e4e7" },
      { token: "type.identifier", foreground: "67e8f9" },
    ],
    colors: {
      "editor.background": "#00000000",
      focusBorder: "#00000000",
      "editor.foreground": "#e4e4e7",
      "editor.lineHighlightBackground": "#ffffff07",
      "editor.lineHighlightBorder": "#00000000",
      "editorLineNumber.foreground": "#3a3a44",
      "editorLineNumber.activeForeground": "#a1a1aa",
      "editor.selectionBackground": "#8b5cf640",
      "editor.inactiveSelectionBackground": "#8b5cf622",
      "editorCursor.foreground": "#a78bfa",
      "editorIndentGuide.background1": "#ffffff0a",
      "editorIndentGuide.activeBackground1": "#ffffff1f",
      "editorGutter.background": "#00000000",
      "editorWidget.background": "#0d0d12",
      "editorWidget.border": "#ffffff14",
      "editorSuggestWidget.background": "#0d0d12",
      "editorSuggestWidget.selectedBackground": "#8b5cf630",
      "editorHoverWidget.background": "#0d0d12",
      "editorBracketMatch.background": "#8b5cf625",
      "editorBracketMatch.border": "#8b5cf660",
      "scrollbarSlider.background": "#ffffff10",
      "scrollbarSlider.hoverBackground": "#ffffff1c",
      "scrollbarSlider.activeBackground": "#ffffff28",
      "editorWarning.foreground": "#fbbf24",
      "editorError.foreground": "#fb7185",
      "editorOverviewRuler.border": "#00000000",
    },
  });

  monaco.editor.defineTheme("tailor-light", {
    base: "vs",
    inherit: true,
    rules: [
      ...shared,
      { token: "comment", foreground: "a1a1aa", fontStyle: "italic" },
      { token: "variant", foreground: "9333ea" },
      { token: "utility", foreground: "0369a1" },
      { token: "number", foreground: "4f46e5" },
      { token: "opacity", foreground: "c026d3" },
      { token: "arbitrary", foreground: "c2410c" },
      { token: "important", foreground: "e11d48" },
      { token: "delimiter", foreground: "0369a1" },
      { token: "tag.css", foreground: "0369a1" },
      { token: "attribute.name.css", foreground: "1d4ed8" },
      { token: "attribute.value.css", foreground: "c2410c" },
      { token: "attribute.value.number.css", foreground: "4f46e5" },
      { token: "attribute.value.unit.css", foreground: "7c3aed" },
      { token: "attribute.value.hex.css", foreground: "db2777" },
      { token: "keyword.css", foreground: "9333ea" },
    ],
    colors: {
      "editor.background": "#00000000",
      focusBorder: "#00000000",
      "editor.lineHighlightBackground": "#0000000a",
      "editor.lineHighlightBorder": "#00000000",
      "editorLineNumber.foreground": "#c4c4cc",
      "editorLineNumber.activeForeground": "#52525b",
      "editor.selectionBackground": "#8b5cf633",
      "editorCursor.foreground": "#7c3aed",
      "editorGutter.background": "#00000000",
      "editorIndentGuide.background1": "#0000000d",
      "scrollbarSlider.background": "#00000012",
      "editorOverviewRuler.border": "#00000000",
    },
  });

  // CSS: validação própria (markers do Tailor) e suporte a nesting sem falsos erros
  const css = monaco.languages.css as unknown as { cssDefaults?: { setOptions: (o: unknown) => void } };
  css.cssDefaults?.setOptions({ validate: false });

  // TSX somente leitura: sem diagnósticos
  const ts = monaco.languages.typescript as unknown as {
    typescriptDefaults?: {
      setDiagnosticsOptions: (o: unknown) => void;
      setCompilerOptions: (o: unknown) => void;
    };
  };
  ts.typescriptDefaults?.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: true });
  ts.typescriptDefaults?.setCompilerOptions({ jsx: 4, allowNonTsExtensions: true });
}
