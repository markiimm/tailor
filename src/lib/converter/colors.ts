import type { ConvertOptions } from "./types";
import { arb, arbInner } from "./values";

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const RAW: Record<string, string> = {
  slate: "f8fafc f1f5f9 e2e8f0 cbd5e1 94a3b8 64748b 475569 334155 1e293b 0f172a 020617",
  gray: "f9fafb f3f4f6 e5e7eb d1d5db 9ca3af 6b7280 4b5563 374151 1f2937 111827 030712",
  zinc: "fafafa f4f4f5 e4e4e7 d4d4d8 a1a1aa 71717a 52525b 3f3f46 27272a 18181b 09090b",
  neutral: "fafafa f5f5f5 e5e5e5 d4d4d4 a3a3a3 737373 525252 404040 262626 171717 0a0a0a",
  stone: "fafaf9 f5f5f4 e7e5e4 d6d3d1 a8a29e 78716c 57534e 44403c 292524 1c1917 0c0a09",
  red: "fef2f2 fee2e2 fecaca fca5a5 f87171 ef4444 dc2626 b91c1c 991b1b 7f1d1d 450a0a",
  orange: "fff7ed ffedd5 fed7aa fdba74 fb923c f97316 ea580c c2410c 9a3412 7c2d12 431407",
  amber: "fffbeb fef3c7 fde68a fcd34d fbbf24 f59e0b d97706 b45309 92400e 78350f 451a03",
  yellow: "fefce8 fef9c3 fef08a fde047 facc15 eab308 ca8a04 a16207 854d0e 713f12 422006",
  lime: "f7fee7 ecfccb d9f99d bef264 a3e635 84cc16 65a30d 4d7c0f 3f6212 365314 1a2e05",
  green: "f0fdf4 dcfce7 bbf7d0 86efac 4ade80 22c55e 16a34a 15803d 166534 14532d 052e16",
  emerald: "ecfdf5 d1fae5 a7f3d0 6ee7b7 34d399 10b981 059669 047857 065f46 064e3b 022c22",
  teal: "f0fdfa ccfbf1 99f6e4 5eead4 2dd4bf 14b8a6 0d9488 0f766e 115e59 134e4a 042f2e",
  cyan: "ecfeff cffafe a5f3fc 67e8f9 22d3ee 06b6d4 0891b2 0e7490 155e75 164e63 083344",
  sky: "f0f9ff e0f2fe bae6fd 7dd3fc 38bdf8 0ea5e9 0284c7 0369a1 075985 0c4a6e 082f49",
  blue: "eff6ff dbeafe bfdbfe 93c5fd 60a5fa 3b82f6 2563eb 1d4ed8 1e40af 1e3a8a 172554",
  indigo: "eef2ff e0e7ff c7d2fe a5b4fc 818cf8 6366f1 4f46e5 4338ca 3730a3 312e81 1e1b4b",
  violet: "f5f3ff ede9fe ddd6fe c4b5fd a78bfa 8b5cf6 7c3aed 6d28d9 5b21b6 4c1d95 2e1065",
  purple: "faf5ff f3e8ff e9d5ff d8b4fe c084fc a855f7 9333ea 7e22ce 6b21a8 581c87 3b0764",
  fuchsia: "fdf4ff fae8ff f5d0fe f0abfc e879f9 d946ef c026d3 a21caf 86198f 701a75 4a044e",
  pink: "fdf2f8 fce7f3 fbcfe8 f9a8d4 f472b6 ec4899 db2777 be185d 9d174d 831843 500724",
  rose: "fff1f2 ffe4e6 fecdd3 fda4af fb7185 f43f5e e11d48 be123c 9f1239 881337 4c0519",
};

const NAMED: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
  red: "#ff0000",
  green: "#008000",
  blue: "#0000ff",
  yellow: "#ffff00",
  orange: "#ffa500",
  purple: "#800080",
  pink: "#ffc0cb",
  gray: "#808080",
  grey: "#808080",
  silver: "#c0c0c0",
  navy: "#000080",
  teal: "#008080",
  aqua: "#00ffff",
  cyan: "#00ffff",
  magenta: "#ff00ff",
  fuchsia: "#ff00ff",
  lime: "#00ff00",
  maroon: "#800000",
  olive: "#808000",
  indigo: "#4b0082",
  violet: "#ee82ee",
  gold: "#ffd700",
  coral: "#ff7f50",
  tomato: "#ff6347",
  crimson: "#dc143c",
  salmon: "#fa8072",
  khaki: "#f0e68c",
  beige: "#f5f5dc",
  ivory: "#fffff0",
  lavender: "#e6e6fa",
  turquoise: "#40e0d0",
  tan: "#d2b48c",
  chocolate: "#d2691e",
  brown: "#a52a2a",
  whitesmoke: "#f5f5f5",
  gainsboro: "#dcdcdc",
  lightgray: "#d3d3d3",
  darkgray: "#a9a9a9",
  dimgray: "#696969",
  royalblue: "#4169e1",
  dodgerblue: "#1e90ff",
  steelblue: "#4682b4",
  skyblue: "#87ceeb",
  slategray: "#708090",
  rebeccapurple: "#663399",
  hotpink: "#ff69b4",
  orangered: "#ff4500",
  seagreen: "#2e8b57",
  forestgreen: "#228b22",
  limegreen: "#32cd32",
};

export interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

type Lab = [number, number, number];

interface PaletteEntry {
  name: string;
  hex: string;
  lab: Lab;
}

function hexToRgb(hex: string): RGBA {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
    a: 1,
  };
}

function rgbToLab({ r, g, b }: RGBA): Lab {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const R = lin(r);
  const G = lin(g);
  const B = lin(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

const PALETTE: PaletteEntry[] = [];
const EXACT: Record<string, string> = { "#ffffff": "white", "#000000": "black" };

for (const [name, list] of Object.entries(RAW)) {
  list.split(" ").forEach((h, i) => {
    const hex = `#${h}`;
    const entry = { name: `${name}-${SHADES[i]}`, hex, lab: rgbToLab(hexToRgb(hex)) };
    PALETTE.push(entry);
    if (!EXACT[hex]) EXACT[hex] = entry.name;
  });
}
PALETTE.push({ name: "white", hex: "#ffffff", lab: rgbToLab(hexToRgb("#ffffff")) });
PALETTE.push({ name: "black", hex: "#000000", lab: rgbToLab(hexToRgb("#000000")) });

const clamp = (n: number, min = 0, max = 255) => Math.min(max, Math.max(min, n));

function parseChannel(v: string, max = 255): number {
  if (v.endsWith("%")) return (parseFloat(v) / 100) * max;
  return parseFloat(v);
}

function parseAlpha(v: string | undefined): number {
  if (v === undefined) return 1;
  if (v.endsWith("%")) return parseFloat(v) / 100;
  return parseFloat(v);
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

export function parseColor(input: string): RGBA | null {
  const v = input.trim().toLowerCase();
  if (NAMED[v]) return hexToRgb(NAMED[v]);
  if (v.startsWith("#")) {
    let h = v.slice(1);
    if (!/^[0-9a-f]+$/.test(h)) return null;
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    const c = hexToRgb(h.slice(0, 6));
    if (h.length === 8) c.a = Math.round((parseInt(h.slice(6, 8), 16) / 255) * 100) / 100;
    return c;
  }
  const fn = /^(rgba?|hsla?)\((.*)\)$/.exec(v);
  if (!fn) return null;
  const parts = fn[2]
    .replace(/\s*\/\s*/, " / ")
    .split(/[\s,]+/)
    .filter((p) => p && p !== "/");
  if (parts.length < 3) return null;
  if (fn[1].startsWith("rgb")) {
    const [r, g, b] = parts.slice(0, 3).map((p) => clamp(Math.round(parseChannel(p))));
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b, a: parseAlpha(parts[3]) };
  }
  const h = parseFloat(parts[0]);
  const s = parseFloat(parts[1]);
  const l = parseFloat(parts[2]);
  if ([h, s, l].some(Number.isNaN)) return null;
  const [r, g, b] = hslToRgb(h, s, l);
  return { r, g, b, a: parseAlpha(parts[3]) };
}

export function toHex({ r, g, b }: RGBA): string {
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

export function isColor(v: string): boolean {
  const s = v.trim().toLowerCase();
  return (
    s === "transparent" ||
    s === "currentcolor" ||
    parseColor(s) !== null ||
    MODERN_COLOR.test(s) ||
    /^var\(--[\w-]+\)$/.test(s)
  );
}

/** Funções de cor modernas que não convertemos para RGB: viram valor arbitrário, fiel ao original. */
const MODERN_COLOR = /^(oklch|oklab|lab|lch|hwb|color|color-mix|light-dark)\(.*\)$/;

function nearestPalette(c: RGBA): string {
  const lab = rgbToLab(c);
  let best = PALETTE[0];
  let bestD = Infinity;
  for (const p of PALETTE) {
    const d = (p.lab[0] - lab[0]) ** 2 + (p.lab[1] - lab[1]) ** 2 + (p.lab[2] - lab[2]) ** 2;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best.name;
}

function alphaSuffix(a: number, o: ConvertOptions): string {
  const pct = Math.round(a * 100);
  if (pct >= 100) return "";
  if (o.version === 4) return `/${pct}`;
  if (pct % 5 === 0) return `/${pct}`;
  if (o.valueMode === "nearest") return `/${Math.round(pct / 5) * 5}`;
  return `/[${Math.round(a * 100) / 100}]`;
}

/**
 * Converte uma cor CSS no sufixo de uma utilidade de cor.
 * Ex.: `#3b82f6` → `blue-500`; `rgba(0,0,0,.5)` → `black/50`.
 */
export function colorValue(raw: string, o: ConvertOptions): string | null {
  const v = raw.trim().toLowerCase();
  if (v === "transparent") return "transparent";
  if (v === "currentcolor") return "current";
  if (v === "inherit") return "inherit";
  if (/^var\(--[\w-]+\)$/.test(raw.trim())) return arb(raw, o, o.version === 3 ? "color" : undefined);
  // No v3 o tipo explícito evita que `text-[oklch(...)]` seja lido como tamanho de fonte.
  if (MODERN_COLOR.test(v)) return o.version === 3 ? `[color:${arbInner(raw.trim())}]` : arb(raw, o);
  const c = parseColor(v);
  if (!c) return null;
  const hex = toHex(c);
  const exact = EXACT[hex];
  let base: string;
  if (exact && (o.colorMode === "palette" || exact === "white" || exact === "black")) base = exact;
  else if (o.colorMode === "palette") base = nearestPalette(c);
  else base = `[${hex}]`;
  return base + alphaSuffix(c.a, o);
}

export const PALETTE_SIZE = PALETTE.length;
