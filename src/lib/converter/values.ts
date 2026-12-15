import type { ConvertOptions } from "./types";

export interface Length {
  num: number;
  unit: string;
}

const LEN_RE =
  /^(-?(?:\d+\.?\d*|\.\d+))(px|rem|em|%|vh|vw|dvh|svh|lvh|ch|ex|vmin|vmax|pt|fr|s|ms|deg|turn|rad)?$/i;

export function parseLength(v: string): Length | null {
  const m = LEN_RE.exec(v.trim());
  if (!m) return null;
  return { num: parseFloat(m[1]), unit: (m[2] || "").toLowerCase() };
}

/** Converte para rem (1rem = 16px). Retorna null para unidades relativas. */
export function toRem(l: Length): number | null {
  if (l.num === 0) return 0;
  if (l.unit === "px") return l.num / 16;
  if (l.unit === "rem") return l.num;
  if (l.unit === "pt") return (l.num * 4) / 3 / 16;
  return null;
}

export const round = (n: number, d = 4) => Math.round(n * 10 ** d) / 10 ** d;
export const fmt = (n: number) => String(round(n));
export const approx = (a: number, b: number, eps = 1e-3) => Math.abs(a - b) < eps;

export function nearestIn(n: number, list: number[]): number {
  return list.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
}

/** Divide um valor no nível superior (ignora parênteses e aspas). */
export function splitTop(value: string, sep: " " | "," | "/"): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  let quote: string | null = null;
  for (const ch of value) {
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    const isSep = sep === " " ? /\s/.test(ch) : ch === sep;
    if (isSep && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Conteúdo interno de um valor arbitrário (espaços → `_`). */
export function arbInner(value: string): string {
  return value
    .trim()
    .replace(/\s*,\s*/g, ",")
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, "_");
}

/** Valor arbitrário: `[13px]` (ou `(--var)` no v4). */
export function arb(value: string, o: ConvertOptions, type?: string): string {
  const v = value.trim();
  const varM = /^var\((--[\w-]+)\)$/.exec(v);
  if (varM) {
    if (o.version === 4) return type ? `(${type}:${varM[1]})` : `(${varM[1]})`;
    return type ? `[${type}:var(${varM[1]})]` : `[var(${varM[1]})]`;
  }
  return `[${arbInner(v)}]`;
}

/** Aceitável como valor arbitrário? (evita palavras-chave globais como `inherit`) */
export function isArbitraryable(v: string): boolean {
  const s = v.trim();
  if (!s || /[;{}]/.test(s)) return false;
  return /\d|\(|#/.test(s);
}

/** Escolhe um nome de escala por valor numérico. */
export function scaleMatch(
  value: number,
  entries: Array<[string, number]>,
  o: ConvertOptions,
  eps = 1e-3,
): string | null {
  const exact = entries.find(([, v]) => approx(v, value, eps));
  if (exact) return exact[0];
  if (o.valueMode !== "nearest") return null;
  let best = entries[0];
  for (const e of entries) if (Math.abs(e[1] - value) < Math.abs(best[1] - value)) best = e;
  return best[0];
}

/** Escala numérica simples (ex.: opacity-50). v4 aceita qualquer inteiro. */
export function numericScale(n: number, v3list: number[], o: ConvertOptions): string | null {
  const r = round(n, 3);
  if (o.version === 4 && Number.isInteger(r) && r >= 0) return String(r);
  if (v3list.some((x) => approx(x, r))) return fmt(r);
  if (o.valueMode === "nearest") return fmt(nearestIn(r, v3list));
  return null;
}

const V3_SPACING = [
  0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44,
  48, 52, 56, 60, 64, 72, 80, 96,
];

/** n em unidades Tailwind (1 = 0.25rem) → passo da escala, se válido. */
export function spacingStep(n: number, o: ConvertOptions): string | null {
  if (o.version === 4) {
    if (Number.isInteger(round(n * 2, 6))) return fmt(n);
    return o.valueMode === "nearest" ? fmt(Math.max(0.5, Math.round(n * 2) / 2)) : null;
  }
  if (V3_SPACING.some((s) => approx(s, n, 1e-6))) return fmt(n);
  return o.valueMode === "nearest" ? fmt(nearestIn(n, V3_SPACING)) : null;
}

const FRACTIONS: Array<[number, string]> = [
  [50, "1/2"],
  [33.3333, "1/3"],
  [66.6667, "2/3"],
  [25, "1/4"],
  [75, "3/4"],
  [20, "1/5"],
  [40, "2/5"],
  [60, "3/5"],
  [80, "4/5"],
  [16.6667, "1/6"],
  [83.3333, "5/6"],
  [100, "full"],
];

export function fraction(pct: number): string | null {
  const f = FRACTIONS.find(([p]) => Math.abs(p - pct) < 0.05);
  return f ? f[1] : null;
}

export interface SpacingOpts {
  neg?: boolean;
  auto?: boolean;
  fractions?: boolean;
}

export interface SpacingValue {
  val: string;
  neg?: boolean;
}

/** Converte um comprimento CSS para um valor da escala de espaçamento. */
export function spacing(raw: string, o: ConvertOptions, so: SpacingOpts = {}): SpacingValue | null {
  let v = raw.trim().toLowerCase();
  if (!v) return null;
  if (v === "auto") return so.auto ? { val: "auto" } : null;
  let neg = false;
  if (v.startsWith("-") && !v.startsWith("--")) {
    neg = true;
    v = v.slice(1);
  }
  const ok = (val: string): SpacingValue =>
    neg && !so.neg ? { val: arb(raw, o) } : { val, neg: neg || undefined };

  const len = parseLength(v);
  if (len) {
    if (len.num === 0) return { val: "0" };
    if (len.unit === "%" && so.fractions) {
      const f = fraction(len.num);
      if (f) return ok(f);
    }
    if (len.unit === "") return null;
    if (len.unit === "px" && len.num === 1) return ok("px");
    const rem = toRem(len);
    if (rem !== null) {
      const s = spacingStep(rem * 4, o);
      if (s) return ok(s);
    }
  }
  if (!isArbitraryable(raw)) return null;
  return { val: arb(raw, o) };
}

/** Tempo CSS → milissegundos */
export function toMs(v: string): number | null {
  const l = parseLength(v);
  if (!l) return null;
  if (l.unit === "s") return round(l.num * 1000, 2);
  if (l.unit === "ms") return l.num;
  if (l.num === 0) return 0;
  return null;
}

/** Ângulo CSS → graus */
export function toDeg(v: string): number | null {
  const l = parseLength(v);
  if (!l) return null;
  if (l.unit === "deg" || (l.unit === "" && l.num === 0)) return l.num;
  if (l.unit === "turn") return l.num * 360;
  if (l.unit === "rad") return round((l.num * 180) / Math.PI, 2);
  return null;
}

export const norm = (v: string) => v.trim().toLowerCase().replace(/\s+/g, " ");
