import type { ConvertOptions, Token } from "./types";
import { colorValue, isColor, parseColor } from "./colors";
import { mergeTokens, sp } from "./optimize";
import {
  arb,
  arbInner,
  fmt,
  isArbitraryable,
  norm,
  numericScale,
  parseLength,
  round,
  scaleMatch,
  spacing,
  type SpacingOpts,
  splitTop,
  toDeg,
  toMs,
  toRem,
} from "./values";

export interface Ctx {
  o: ConvertOptions;
}

/** Retorna tokens, `[]` (tratado sem classe) ou `null` (não suportado). */
export type Mapper = (value: string, ctx: Ctx, prop: string) => Token[] | null;

export const t = (group: string, cls: string): Token => ({ group, cls });

const kw =
  (group: string, map: Record<string, string>): Mapper =>
  (v) => {
    const c = map[norm(v)];
    if (c === undefined) return null;
    if (c === "") return [];
    return c.split(" ").map((cls, i) => t(i === 0 ? group : `${group}:${i}`, cls));
  };

const same = (group: string, prefix: string, values: string[]): Mapper =>
  kw(group, Object.fromEntries(values.map((v) => [v, `${prefix}${v}`])));

/* ------------------------------------------------------------------ */
/* Espaçamento                                                         */
/* ------------------------------------------------------------------ */

const spacingProp =
  (ns: string, so: SpacingOpts): Mapper =>
  (v, { o }) => {
    const r = spacing(v, o, so);
    return r ? [sp(ns, r.val, r.neg)] : null;
  };

/** Shorthand de 1–4 valores (padding, margin, inset…) */
const boxShorthand =
  (names: [string, string, string, string], so: SpacingOpts): Mapper =>
  (v, { o }) => {
    const parts = splitTop(v, " ");
    if (parts.length < 1 || parts.length > 4) return null;
    const [top, right = top, bottom = top, left = right] = parts;
    const vals = [top, right, bottom, left].map((x) => spacing(x, o, so));
    if (vals.some((x) => !x)) return null;
    return mergeTokens(vals.map((x, i) => sp(names[i], x!.val, x!.neg)));
  };

const pairShorthand =
  (a: string, b: string, so: SpacingOpts): Mapper =>
  (v, { o }) => {
    const parts = splitTop(v, " ");
    if (parts.length < 1 || parts.length > 2) return null;
    const [x, y = x] = parts.map((p) => spacing(p, o, so));
    if (!x || !y) return null;
    return mergeTokens([sp(a, x.val, x.neg), sp(b, y.val, y.neg)], false);
  };

/* ------------------------------------------------------------------ */
/* Dimensões                                                           */
/* ------------------------------------------------------------------ */

const MAX_W: Array<[string, number]> = [
  ["3xs", 16],
  ["2xs", 18],
  ["xs", 20],
  ["sm", 24],
  ["md", 28],
  ["lg", 32],
  ["xl", 36],
  ["2xl", 42],
  ["3xl", 48],
  ["4xl", 56],
  ["5xl", 64],
  ["6xl", 72],
  ["7xl", 80],
];

const sizeProp =
  (ns: string): Mapper =>
  (v, { o }) => {
    const s = norm(v);
    const horizontal = ns.includes("w");
    const kws: Record<string, string> = {
      "fit-content": "fit",
      "min-content": "min",
      "max-content": "max",
      "100%": "full",
    };
    if (!ns.startsWith("max")) kws.auto = "auto";
    if (horizontal) kws["100vw"] = "screen";
    else {
      kws["100vh"] = "screen";
      kws["100dvh"] = "dvh";
      kws["100svh"] = "svh";
      kws["100lvh"] = "lvh";
    }
    if (ns.startsWith("max")) kws.none = "none";
    if (kws[s]) return [sp(ns, kws[s])];
    if (ns === "max-w") {
      if (s === "65ch") return [sp(ns, "prose")];
      const len = parseLength(s);
      const rem = len ? toRem(len) : null;
      if (rem !== null && rem >= 16) {
        const exact = MAX_W.find(([, r]) => Math.abs(r - rem) < 1e-3);
        if (exact && (o.version === 4 || !["3xs", "2xs"].includes(exact[0])))
          return [sp(ns, exact[0])];
        if (o.valueMode === "nearest") {
          const list = MAX_W.filter(([n]) => o.version === 4 || !["3xs", "2xs"].includes(n));
          return [sp(ns, scaleMatch(rem, list, o)!)];
        }
      }
    }
    const r = spacing(s, o, { fractions: true });
    return r ? [sp(ns, r.val)] : null;
  };

/* ------------------------------------------------------------------ */
/* Tipografia                                                          */
/* ------------------------------------------------------------------ */

const FONT_SIZES: Array<[string, number]> = [
  ["xs", 0.75],
  ["sm", 0.875],
  ["base", 1],
  ["lg", 1.125],
  ["xl", 1.25],
  ["2xl", 1.5],
  ["3xl", 1.875],
  ["4xl", 2.25],
  ["5xl", 3],
  ["6xl", 3.75],
  ["7xl", 4.5],
  ["8xl", 6],
  ["9xl", 8],
];

const fontSize: Mapper = (v, { o }) => {
  const s = norm(v);
  const len = parseLength(s);
  const rem = len ? toRem(len) : null;
  if (rem !== null && rem > 0) {
    const name = scaleMatch(rem, FONT_SIZES, o);
    if (name) return [t("font-size", `text-${name}`)];
  }
  if (!isArbitraryable(s)) return null;
  return [t("font-size", `text-${arb(v, o, "length")}`)];
};

const FONT_WEIGHTS: Array<[string, number]> = [
  ["thin", 100],
  ["extralight", 200],
  ["light", 300],
  ["normal", 400],
  ["medium", 500],
  ["semibold", 600],
  ["bold", 700],
  ["extrabold", 800],
  ["black", 900],
];

const fontWeight: Mapper = (v, { o }) => {
  const s = norm(v);
  const n = s === "normal" ? 400 : s === "bold" ? 700 : parseFloat(s);
  if (Number.isNaN(n)) return null;
  const name = scaleMatch(n, FONT_WEIGHTS, { ...o }, 0.5);
  return [t("font-weight", name ? `font-${name}` : `font-[${n}]`)];
};

const GENERIC_SANS = ["ui-sans-serif", "system-ui", "sans-serif", "-apple-system", "blinkmacsystemfont"];
const GENERIC_SERIF = ["ui-serif", "serif", "georgia", "cambria", "times new roman", "times"];
const GENERIC_MONO = ["ui-monospace", "monospace", "sfmono-regular", "menlo", "monaco", "consolas", "courier new"];
const GENERICS = [...GENERIC_SANS, ...GENERIC_SERIF, ...GENERIC_MONO, "cursive", "fantasy"];

const fontFamily: Mapper = (v, { o }) => {
  const raw = splitTop(v, ",");
  const names = raw.map((s) => s.trim().replace(/^['"]|['"]$/g, ""));
  const lower = names.map((n) => n.toLowerCase());
  const pick = (list: string[]) => list.includes(lower[0]) || (o.valueMode === "nearest" && lower.some((n) => list.includes(n)));
  if (pick(GENERIC_MONO)) return [t("font-family", "font-mono")];
  if (pick(GENERIC_SERIF)) return [t("font-family", "font-serif")];
  if (pick(GENERIC_SANS)) return [t("font-family", "font-sans")];
  if (/^var\(/.test(v.trim())) return [t("font-family", `font-${arb(v, o, "family-name")}`)];
  const inner = names
    .map((n, i) => (GENERICS.includes(lower[i]) ? n : `'${n}'`))
    .join(",")
    .replace(/\s+/g, "_");
  return [t("font-family", `font-[${inner}]`)];
};

const LEADING: Array<[string, number]> = [
  ["none", 1],
  ["tight", 1.25],
  ["snug", 1.375],
  ["normal", 1.5],
  ["relaxed", 1.625],
  ["loose", 2],
];

const lineHeight: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "normal") return [t("leading", "leading-normal")];
  const len = parseLength(s);
  if (len) {
    const ratio = len.unit === "" ? len.num : len.unit === "%" ? len.num / 100 : null;
    if (ratio !== null) {
      const name = scaleMatch(ratio, LEADING, o);
      return [t("leading", name ? `leading-${name}` : `leading-[${fmt(ratio)}]`)];
    }
    const rem = toRem(len);
    if (rem !== null) {
      const n = rem * 4;
      if (o.version === 4) {
        if (Number.isInteger(round(n * 2))) return [t("leading", `leading-${fmt(n)}`)];
      } else if (Number.isInteger(round(n)) && n >= 3 && n <= 10) {
        return [t("leading", `leading-${fmt(n)}`)];
      }
      if (o.valueMode === "nearest") {
        const step = o.version === 4 ? Math.round(n * 2) / 2 : Math.min(10, Math.max(3, Math.round(n)));
        return [t("leading", `leading-${fmt(step)}`)];
      }
    }
  }
  if (!isArbitraryable(s)) return null;
  return [t("leading", `leading-${arb(v, o)}`)];
};

const TRACKING: Array<[string, number]> = [
  ["tighter", -0.05],
  ["tight", -0.025],
  ["normal", 0],
  ["wide", 0.025],
  ["wider", 0.05],
  ["widest", 0.1],
];

const letterSpacing: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "normal") return [t("tracking", "tracking-normal")];
  const len = parseLength(s);
  if (len) {
    let em: number | null = null;
    if (len.unit === "em" || len.num === 0) em = len.num;
    else if (o.valueMode === "nearest" && (len.unit === "px" || len.unit === "rem")) em = (toRem(len) ?? 0);
    if (em !== null) {
      const name = scaleMatch(em, TRACKING, o, 1e-3);
      if (name) return [t("tracking", `tracking-${name}`)];
    }
  }
  if (!isArbitraryable(s)) return null;
  return [t("tracking", `tracking-${arb(v, o)}`)];
};

const textDecoration: Mapper = (v, { o }) => {
  const parts = splitTop(norm(v), " ");
  const out: Token[] = [];
  for (const p of parts) {
    if (p === "underline") out.push(t("decoration-line", "underline"));
    else if (p === "line-through") out.push(t("decoration-line", "line-through"));
    else if (p === "overline") out.push(t("decoration-line", "overline"));
    else if (p === "none") out.push(t("decoration-line", "no-underline"));
    else if (["solid", "double", "dotted", "dashed", "wavy"].includes(p)) out.push(t("decoration-style", `decoration-${p}`));
    else if (isColor(p)) {
      const c = colorValue(p, o);
      if (!c) return null;
      out.push(t("decoration-color", `decoration-${c}`));
    } else {
      const th = decorationThickness(p, { o }, "");
      if (!th) return null;
      out.push(...th);
    }
  }
  return out;
};

const decorationThickness: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "auto") return [t("decoration-thickness", "decoration-auto")];
  if (s === "from-font") return [t("decoration-thickness", "decoration-from-font")];
  const len = parseLength(s);
  if (len?.unit === "px" || len?.num === 0) {
    const n = numericScale(len.num, [0, 1, 2, 4, 8], o);
    if (n) return [t("decoration-thickness", `decoration-${n}`)];
  }
  if (!isArbitraryable(s)) return null;
  return [t("decoration-thickness", `decoration-${arb(v, o, o.version === 3 ? "length" : undefined)}`)];
};

const underlineOffset: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "auto") return [t("underline-offset", "underline-offset-auto")];
  const len = parseLength(s);
  if (len?.unit === "px" || len?.num === 0) {
    const n = numericScale(len.num, [0, 1, 2, 4, 8], o);
    if (n) return [t("underline-offset", `underline-offset-${n}`)];
  }
  if (!isArbitraryable(s)) return null;
  return [t("underline-offset", `underline-offset-${arb(v, o)}`)];
};

/* ------------------------------------------------------------------ */
/* Cores                                                               */
/* ------------------------------------------------------------------ */

const colorProp =
  (group: string, prefix: string, extra: Record<string, string> = {}): Mapper =>
  (v, { o }) => {
    const s = norm(v);
    if (extra[s]) return [t(group, extra[s])];
    const c = colorValue(v, o);
    return c ? [t(group, `${prefix}-${c}`)] : null;
  };

/* ------------------------------------------------------------------ */
/* Backgrounds e gradientes                                            */
/* ------------------------------------------------------------------ */

const DIRS: Record<string, string> = {
  "to top": "t",
  "to top right": "tr",
  "to right top": "tr",
  "to right": "r",
  "to bottom right": "br",
  "to right bottom": "br",
  "to bottom": "b",
  "to bottom left": "bl",
  "to left bottom": "bl",
  "to left": "l",
  "to top left": "tl",
  "to left top": "tl",
};
const DEG_DIRS: Record<number, string> = { 0: "t", 45: "tr", 90: "r", 135: "br", 180: "b", 225: "bl", 270: "l", 315: "tl", 360: "t" };

function gradient(v: string, o: ConvertOptions): Token[] | null {
  const m = /^(linear|radial)-gradient\((.*)\)$/i.exec(v.trim());
  if (!m) return null;
  const type = m[1].toLowerCase();
  const args = splitTop(m[2], ",");
  let dirClass: string | null = null;
  let stops = args;
  if (type === "linear") {
    const first = norm(args[0]);
    let dir: string | null = null;
    let deg: number | null = null;
    if (first.startsWith("to ")) {
      dir = DIRS[first] ?? null;
      stops = args.slice(1);
      if (!dir) return null;
    } else if (toDeg(first) !== null) {
      deg = ((toDeg(first)! % 360) + 360) % 360;
      dir = DEG_DIRS[deg] ?? null;
      stops = args.slice(1);
    } else dir = "b";
    if (dir) dirClass = o.version === 4 ? `bg-linear-to-${dir}` : `bg-gradient-to-${dir}`;
    else if (o.version === 4 && deg !== null && Number.isInteger(deg)) dirClass = `bg-linear-${deg}`;
    else return null;
  } else {
    if (o.version !== 4) return null;
    const first = norm(args[0]);
    if (!isColor(splitTop(first, " ")[0])) {
      if (!["circle", "ellipse", "circle at center", "ellipse at center"].includes(first)) return null;
      stops = args.slice(1);
    }
    dirClass = "bg-radial";
  }
  if (stops.length < 2 || stops.length > 3) return null;
  const tokens: Token[] = [t("bg-image", dirClass)];
  const roles = stops.length === 2 ? ["from", "to"] : ["from", "via", "to"];
  for (let i = 0; i < stops.length; i++) {
    const [color, pos] = splitTop(stops[i], " ");
    const c = colorValue(color, o);
    if (!c) return null;
    tokens.push(t(roles[i], `${roles[i]}-${c}`));
    if (pos) {
      const defaults = roles.length === 2 ? ["0%", "100%"] : ["0%", "50%", "100%"];
      if (pos !== defaults[i]) {
        const len = parseLength(pos);
        if (!len || len.unit !== "%") return null;
        tokens.push(t(`${roles[i]}-pos`, `${roles[i]}-${o.version === 4 ? `${fmt(len.num)}%` : `[${fmt(len.num)}%]`}`));
      }
    }
  }
  return tokens;
}

const bgImage: Mapper = (v, { o }) => {
  const s = v.trim();
  if (norm(s) === "none") return [t("bg-image", "bg-none")];
  const g = gradient(s, o);
  if (g) return g;
  if (/^(url|linear-gradient|radial-gradient|conic-gradient)\(/i.test(s)) return [t("bg-image", `bg-[${arbInner(s)}]`)];
  return null;
};

const BG_POS = ["center", "top", "bottom", "left", "right", "left top", "left bottom", "right top", "right bottom", "top left", "top right", "bottom left", "bottom right"];

function position(s: string, o: ConvertOptions): string | null {
  const n = norm(s).replace("center center", "center");
  if (!BG_POS.includes(n)) return null;
  const parts = n.split(" ");
  if (parts.length === 1) return parts[0];
  const vert = parts.find((p) => p === "top" || p === "bottom")!;
  const hor = parts.find((p) => p === "left" || p === "right")!;
  return o.version === 4 ? `${vert}-${hor}` : `${hor}-${vert}`;
}

const bgPosition: Mapper = (v, { o }) => {
  const p = position(v, o);
  if (p) return [t("bg-position", `bg-${p}`)];
  if (!isArbitraryable(v)) return null;
  return [t("bg-position", `bg-[position:${arbInner(v)}]`)];
};

const bgSize: Mapper = (v) => {
  const s = norm(v);
  if (["auto", "cover", "contain"].includes(s)) return [t("bg-size", `bg-${s}`)];
  if (!isArbitraryable(s)) return null;
  return [t("bg-size", `bg-[length:${arbInner(v)}]`)];
};

const bgRepeat = kw("bg-repeat", {
  repeat: "bg-repeat",
  "no-repeat": "bg-no-repeat",
  "repeat-x": "bg-repeat-x",
  "repeat-y": "bg-repeat-y",
  round: "bg-repeat-round",
  space: "bg-repeat-space",
});

const bgColor = colorProp("bg-color", "bg");

const background: Mapper = (v, ctx) => {
  const s = v.trim();
  if (norm(s) === "none" || norm(s) === "transparent") return [t("bg-color", "bg-transparent")];
  if (isColor(s)) return bgColor(s, ctx, "background-color");
  const g = gradient(s, ctx.o);
  if (g) return g;
  // url(...) [no-repeat] [center] [/ cover]
  const out: Token[] = [];
  const [main, size] = splitTop(s, "/");
  const parts = splitTop(main, " ");
  const posParts: string[] = [];
  for (const p of parts) {
    const n = norm(p);
    if (/^url\(/i.test(p) || /gradient\(/i.test(p)) {
      const img = bgImage(p, ctx, "background-image");
      if (!img) return null;
      out.push(...img);
    } else if (bgRepeat(n, ctx, "") !== null) out.push(...bgRepeat(n, ctx, "")!);
    else if (["center", "top", "bottom", "left", "right"].includes(n)) posParts.push(n);
    else if (isColor(p)) out.push(...(bgColor(p, ctx, "") ?? []));
    else if (n === "fixed" || n === "local" || n === "scroll") out.push(t("bg-attachment", `bg-${n}`));
    else return null;
  }
  if (posParts.length) {
    const p = position(posParts.join(" "), ctx.o);
    if (!p) return null;
    out.push(t("bg-position", `bg-${p}`));
  }
  if (size) {
    const sz = bgSize(size, ctx, "");
    if (!sz) return null;
    out.push(...sz);
  }
  return out.length ? out : null;
};

/* ------------------------------------------------------------------ */
/* Bordas, raios, outline e ring                                       */
/* ------------------------------------------------------------------ */

const BORDER_STYLES = ["solid", "dashed", "dotted", "double", "hidden", "none", "groove", "ridge", "inset", "outset"];

function borderWidthVal(raw: string, o: ConvertOptions): string | null {
  const s = norm(raw);
  const named: Record<string, number> = { thin: 1, medium: 3, thick: 5 };
  const px = named[s] ?? (() => {
    const len = parseLength(s);
    if (!len) return null;
    if (len.num === 0) return 0;
    const rem = toRem(len);
    return rem === null ? null : rem * 16;
  })();
  if (px === null) return isArbitraryable(s) ? arb(raw, o, o.version === 3 ? "length" : undefined) : null;
  if (px === 1) return "";
  const n = numericScale(px, [0, 2, 4, 8], o);
  return n ?? `[${fmt(px)}px]`;
}

const SIDE_NS: Record<string, string> = { "": "border", top: "border-t", right: "border-r", bottom: "border-b", left: "border-l" };

const borderShorthand =
  (side: string): Mapper =>
  (v, { o }) => {
    const ns = SIDE_NS[side];
    const s = norm(v);
    if (s === "none" || s === "0" || s === "0px" || s === "0 none") return [sp(ns, "0")];
    const parts = splitTop(v, " ");
    const out: Token[] = [];
    let width: string | null = null;
    for (const p of parts) {
      const n = norm(p);
      if (BORDER_STYLES.includes(n)) {
        if (n === "none" || n === "hidden") return [sp(ns, "0")];
        if (n !== "solid") out.push(t("border-style", `border-${n}`));
      } else if (isColor(p)) {
        const c = colorValue(p, o);
        if (!c) return null;
        out.push(t(`${ns}-color`, `${ns}-${c}`));
      } else {
        width = borderWidthVal(p, o);
        if (width === null) return null;
      }
    }
    out.unshift(sp(ns, width ?? ""));
    return out;
  };

const borderWidth: Mapper = (v, { o }) => {
  const parts = splitTop(v, " ");
  if (parts.length > 4) return null;
  const [a, b = a, c = a, d = b] = parts.map((p) => borderWidthVal(p, o));
  if ([a, b, c, d].some((x) => x === null)) return null;
  return mergeTokens([sp("border-t", a!), sp("border-r", b!), sp("border-b", c!), sp("border-l", d!)]);
};

const sideWidth =
  (side: string): Mapper =>
  (v, { o }) => {
    const w = borderWidthVal(v, o);
    return w === null ? null : [sp(SIDE_NS[side], w)];
  };

const borderColor: Mapper = (v, { o }) => {
  const parts = splitTop(v, " ");
  if (parts.length === 1) {
    const c = colorValue(v, o);
    return c ? [t("border-color", `border-${c}`)] : null;
  }
  const [a, b = a, c = a, d = b] = parts.map((p) => colorValue(p, o));
  if ([a, b, c, d].some((x) => !x)) return null;
  const out: Token[] = [];
  if (a === c) out.push(t("border-y-color", `border-y-${a}`));
  else out.push(t("border-t-color", `border-t-${a}`), t("border-b-color", `border-b-${c}`));
  if (b === d) out.push(t("border-x-color", `border-x-${b}`));
  else out.push(t("border-r-color", `border-r-${b}`), t("border-l-color", `border-l-${d}`));
  return out;
};

function radiusVal(raw: string, o: ConvertOptions): string | null {
  const s = norm(raw);
  const len = parseLength(s);
  if (!len) return isArbitraryable(s) ? arb(raw, o) : null;
  if (len.num === 0) return "none";
  if (len.unit === "%") return len.num >= 50 ? "full" : arb(raw, o);
  const rem = toRem(len);
  if (rem === null) return arb(raw, o);
  if (rem * 16 >= 100) return "full";
  const scale: Array<[string, number]> =
    o.version === 4
      ? [["xs", 0.125], ["sm", 0.25], ["md", 0.375], ["lg", 0.5], ["xl", 0.75], ["2xl", 1], ["3xl", 1.5], ["4xl", 2]]
      : [["sm", 0.125], ["", 0.25], ["md", 0.375], ["lg", 0.5], ["xl", 0.75], ["2xl", 1], ["3xl", 1.5]];
  const name = scaleMatch(rem, scale, o);
  return name ?? arb(raw, o);
}

const borderRadius: Mapper = (v, { o }) => {
  if (v.includes("/")) {
    return isArbitraryable(v) ? [sp("rounded", arb(v, o))] : null;
  }
  const parts = splitTop(v, " ");
  if (parts.length > 4) return null;
  const [a, b = a, c = a, d = b] = parts.map((p) => radiusVal(p, o));
  if ([a, b, c, d].some((x) => x === null)) return null;
  return mergeTokens([sp("rounded-tl", a!), sp("rounded-tr", b!), sp("rounded-br", c!), sp("rounded-bl", d!)]);
};

const cornerRadius =
  (ns: string): Mapper =>
  (v, { o }) => {
    const r = radiusVal(v, o);
    return r === null ? null : [sp(ns, r)];
  };

const outlineNone = (o: ConvertOptions) => (o.version === 4 ? "outline-hidden" : "outline-none");

const outlineWidth: Mapper = (v, { o }) => {
  const len = parseLength(norm(v));
  if (len && (len.unit === "px" || len.num === 0)) {
    const n = numericScale(len.num, [0, 1, 2, 4, 8], o);
    if (n) return [t("outline-width", `outline-${n}`)];
  }
  return isArbitraryable(v) ? [t("outline-width", `outline-${arb(v, o, o.version === 3 ? "length" : undefined)}`)] : null;
};

const outline: Mapper = (v, ctx) => {
  const s = norm(v);
  if (s === "none" || s === "0" || s === "0 none") return [t("outline-style", outlineNone(ctx.o))];
  const out: Token[] = [];
  for (const p of splitTop(v, " ")) {
    const n = norm(p);
    if (["solid", "dashed", "dotted", "double"].includes(n)) out.push(t("outline-style", n === "solid" ? (ctx.o.version === 4 ? "outline-solid" : "outline") : `outline-${n}`));
    else if (n === "none") out.push(t("outline-style", outlineNone(ctx.o)));
    else if (isColor(p)) {
      const c = colorValue(p, ctx.o);
      if (!c) return null;
      out.push(t("outline-color", `outline-${c}`));
    } else {
      const w = outlineWidth(p, ctx, "");
      if (!w) return null;
      out.push(...w);
    }
  }
  return out;
};

const outlineOffset: Mapper = (v, { o }) => {
  const len = parseLength(norm(v));
  if (len && (len.unit === "px" || len.num === 0)) {
    const neg = len.num < 0;
    const n = numericScale(Math.abs(len.num), [0, 1, 2, 4, 8], o);
    if (n) return [{ ...t("outline-offset", `outline-offset-${n}`), neg }];
  }
  return isArbitraryable(v) ? [t("outline-offset", `outline-offset-${arb(v, o)}`)] : null;
};

/* ------------------------------------------------------------------ */
/* Sombras e efeitos                                                   */
/* ------------------------------------------------------------------ */

const SHADOW_KEYS: Array<[number, number]> = [
  [1, 2],
  [1, 3],
  [4, 6],
  [10, 15],
  [20, 25],
  [25, 50],
];

function shadowNames(o: ConvertOptions) {
  return o.version === 4
    ? ["shadow-xs", "shadow-sm", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl"]
    : ["shadow-sm", "shadow", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl"];
}

const boxShadow: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "none") return [t("shadow", "shadow-none")];
  const layers = splitTop(v, ",");
  const first = splitTop(layers[0], " ");
  const inset = first.some((p) => norm(p) === "inset");
  const colorPart = first.find((p) => isColor(p));
  const lens = first.filter((p) => norm(p) !== "inset" && p !== colorPart).map((p) => parseLength(p));
  if (lens.some((l) => !l || (l.unit !== "px" && l.num !== 0))) {
    return isArbitraryable(v) ? [t("shadow", `shadow-[${arbInner(v)}]`)] : null;
  }
  const [x = 0, y = 0, blur = 0, spread = 0] = lens.map((l) => l!.num);
  const color = colorPart ? parseColor(colorPart) : null;

  // Anel: 0 0 0 Npx cor → ring
  if (layers.length === 1 && !inset && x === 0 && y === 0 && blur === 0 && spread > 0) {
    const out: Token[] = [];
    if (o.version === 4) out.push(t("ring", spread === 1 ? "ring" : `ring-${fmt(spread)}`));
    else if (spread === 3) out.push(t("ring", "ring"));
    else if ([0, 1, 2, 4, 8].includes(spread)) out.push(t("ring", `ring-${spread}`));
    else out.push(t("ring", `ring-[${fmt(spread)}px]`));
    if (colorPart) {
      const c = colorValue(colorPart, o);
      if (c) out.push(t("ring-color", `ring-${c}`));
    }
    return out;
  }

  if (inset) {
    if (layers.length === 1 && y === 2 && blur === 4) return [t("shadow", o.version === 4 ? "inset-shadow-sm" : "shadow-inner")];
    return [t("shadow", `shadow-[${arbInner(v)}]`)];
  }

  const names = shadowNames(o);
  let idx = SHADOW_KEYS.findIndex(([ky, kb]) => ky === y && kb === blur && x === 0);
  if (idx < 0 && o.valueMode === "nearest" && x === 0) {
    idx = SHADOW_KEYS.reduce((best, [, kb], i) => (Math.abs(kb - blur) < Math.abs(SHADOW_KEYS[best][1] - blur) ? i : best), 0);
  }
  if (idx < 0) return [t("shadow", `shadow-[${arbInner(v)}]`)];
  const out = [t("shadow", names[idx])];
  // cor da sombra (ignora preto translúcido padrão)
  if (color && !(color.r < 20 && color.g < 20 && color.b < 20)) {
    const c = colorValue(colorPart!, o);
    if (c) out.push(t("shadow-color", `shadow-${c}`));
  }
  return out;
};

const opacity: Mapper = (v, { o }) => {
  const len = parseLength(norm(v));
  if (!len || (len.unit !== "" && len.unit !== "%")) return null;
  const pct = len.unit === "%" ? len.num : len.num * 100;
  const steps = Array.from({ length: 21 }, (_, i) => i * 5);
  const n = numericScale(round(pct, 2), steps, o);
  return [t("opacity", n ? `opacity-${n}` : `opacity-[${fmt(pct / 100)}]`)];
};

const BLUR_V3: Array<[string, number]> = [["none", 0], ["sm", 4], ["", 8], ["md", 12], ["lg", 16], ["xl", 24], ["2xl", 40], ["3xl", 64]];
const BLUR_V4: Array<[string, number]> = [["none", 0], ["xs", 4], ["sm", 8], ["md", 12], ["lg", 16], ["xl", 24], ["2xl", 40], ["3xl", 64]];

function filterTokens(v: string, o: ConvertOptions, prefix: "" | "backdrop-"): Token[] | null {
  const s = v.trim();
  if (norm(s) === "none") return [t(`${prefix}filter`, `${prefix}filter-none`)];
  const fns = [...s.matchAll(/([a-z-]+)\(([^()]*(?:\([^()]*\))?[^()]*)\)/gi)];
  if (!fns.length) return null;
  const out: Token[] = [];
  const pctOf = (arg: string) => {
    const l = parseLength(arg);
    if (!l) return null;
    return l.unit === "%" ? l.num : l.unit === "" ? l.num * 100 : null;
  };
  for (const [, name, argRaw] of fns) {
    const fn = name.toLowerCase();
    const arg = argRaw.trim();
    const g = `${prefix}${fn}`;
    if (fn === "blur") {
      const len = parseLength(arg);
      const px = len ? (len.num === 0 ? 0 : toRem(len) !== null ? toRem(len)! * 16 : null) : null;
      const name2 = px === null ? null : scaleMatch(px, o.version === 4 ? BLUR_V4 : BLUR_V3, o);
      if (name2 !== null) out.push(t(g, name2 === "" ? `${prefix}blur` : `${prefix}blur-${name2}`));
      else out.push(t(g, `${prefix}blur-${arb(arg, o)}`));
      continue;
    }
    const scales: Record<string, number[]> = {
      brightness: [0, 50, 75, 90, 95, 100, 105, 110, 125, 150, 200],
      contrast: [0, 50, 75, 100, 125, 150, 200],
      saturate: [0, 50, 100, 150, 200],
      opacity: [0, 5, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 95, 100],
    };
    if (scales[fn]) {
      const pct = pctOf(arg);
      const n = pct === null ? null : numericScale(pct, scales[fn], o);
      out.push(t(g, n !== null ? `${g}-${n}` : `${g}-[${arbInner(arg)}]`));
      continue;
    }
    if (["grayscale", "invert", "sepia"].includes(fn)) {
      const pct = arg === "" ? 100 : pctOf(arg);
      if (pct === 100) out.push(t(g, g));
      else if (pct === 0) out.push(t(g, `${g}-0`));
      else out.push(t(g, `${g}-[${arbInner(arg)}]`));
      continue;
    }
    if (fn === "hue-rotate") {
      const deg = toDeg(arg);
      if (deg === null) return null;
      const n = numericScale(Math.abs(deg), [0, 15, 30, 60, 90, 180], o);
      out.push({ ...t(g, n !== null ? `${g}-${n}` : `${g}-[${fmt(Math.abs(deg))}deg]`), neg: deg < 0 });
      continue;
    }
    if (fn === "drop-shadow" && !prefix) {
      out.push(t(g, `drop-shadow-[${arbInner(arg)}]`));
      continue;
    }
    return null;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Transições, transformações e animações                              */
/* ------------------------------------------------------------------ */

const COLOR_PROPS = ["color", "background-color", "border-color", "background", "fill", "stroke", "text-decoration-color", "outline-color"];

function transitionPropertyClass(props: string[]): string | null {
  const p = props.map(norm);
  if (p.includes("none")) return "transition-none";
  if (p.includes("all")) return "transition-all";
  if (p.every((x) => COLOR_PROPS.includes(x))) return "transition-colors";
  if (p.length === 1 && p[0] === "opacity") return "transition-opacity";
  if (p.length === 1 && p[0] === "transform") return "transition-transform";
  if (p.length === 1 && p[0] === "box-shadow") return "transition-shadow";
  if (p.every((x) => [...COLOR_PROPS, "opacity", "box-shadow", "transform", "filter", "backdrop-filter"].includes(x))) return "transition";
  return null;
}

function durationClass(ms: number, prefix: "duration" | "delay", o: ConvertOptions): string {
  const n = numericScale(ms, [0, 75, 100, 150, 200, 300, 500, 700, 1000], o);
  return n !== null ? `${prefix}-${n}` : `${prefix}-[${fmt(ms)}ms]`;
}

function easeClass(v: string): string | null {
  const s = norm(v);
  const map: Record<string, string> = {
    linear: "ease-linear",
    "ease-in": "ease-in",
    "ease-out": "ease-out",
    "ease-in-out": "ease-in-out",
    // `ease` do CSS é cubic-bezier(0.25, 0.1, 0.25, 1); a curva padrão do Tailwind é outra.
    // Quando escrito explicitamente, mantemos a curva original para não mudar a animação.
    ease: "ease-[ease]",
  };
  if (s in map) return map[s];
  if (/^cubic-bezier\(/.test(s)) return `ease-[${arbInner(s)}]`;
  if (/^steps\(/.test(s)) return `ease-[${arbInner(s)}]`;
  return null;
}

const transition: Mapper = (v, { o }) => {
  const layers = splitTop(v, ",");
  const props: string[] = [];
  let duration: number | null = null;
  let delay: number | null = null;
  let ease: string | null = null;
  for (const layer of layers) {
    let timeCount = 0;
    for (const part of splitTop(layer, " ")) {
      const ms = toMs(part);
      if (ms !== null && /m?s$/i.test(part)) {
        if (timeCount === 0) duration ??= ms;
        else delay ??= ms;
        timeCount++;
        continue;
      }
      const e = easeClass(part);
      if (e !== null) {
        ease ??= e;
        continue;
      }
      props.push(part);
    }
  }
  if (!props.length) props.push("all");
  const tp = transitionPropertyClass(props);
  if (!tp) return null;
  const out = [t("transition", tp)];
  if (tp !== "transition-none") {
    if (duration !== null) out.push(t("duration", durationClass(duration, "duration", o)));
    if (ease) out.push(t("ease", ease));
    if (delay) out.push(t("delay", durationClass(delay, "delay", o)));
  }
  return out;
};

const transitionProperty: Mapper = (v) => {
  const tp = transitionPropertyClass(splitTop(v, ","));
  return tp ? [t("transition", tp)] : null;
};

const transitionDuration =
  (prefix: "duration" | "delay"): Mapper =>
  (v, { o }) => {
    const ms = toMs(splitTop(v, ",")[0]);
    return ms === null ? null : [t(prefix, durationClass(ms, prefix, o))];
  };

const transitionTiming: Mapper = (v) => {
  const e = easeClass(splitTop(v, ",")[0]);
  return e === null ? null : e === "" ? [] : [t("ease", e)];
};

const transform: Mapper = (v, { o }) => {
  const s = v.trim();
  if (norm(s) === "none") return [t("transform", "transform-none")];
  const fns = [...s.matchAll(/([a-z0-9]+)\(([^()]*(?:\([^()]*\))?[^()]*)\)/gi)];
  if (!fns.length) return null;
  const out: Token[] = [];
  const translate = (axis: "x" | "y", arg: string) => {
    const r = spacing(arg, o, { neg: true, fractions: true });
    if (!r) return false;
    out.push(sp(`translate-${axis}`, r.val, r.neg));
    return true;
  };
  const scaleCls = (ns: string, arg: string) => {
    const l = parseLength(arg);
    if (!l || (l.unit !== "" && l.unit !== "%")) return false;
    const pct = l.unit === "%" ? l.num : l.num * 100;
    const n = numericScale(round(pct, 2), [0, 50, 75, 90, 95, 100, 105, 110, 125, 150], o);
    out.push(n !== null ? sp(ns, n) : sp(ns, `[${fmt(pct / 100)}]`));
    return true;
  };
  const angle = (ns: string, arg: string, list: number[]) => {
    const deg = toDeg(arg);
    if (deg === null) return false;
    const n = numericScale(Math.abs(deg), list, o);
    out.push(n !== null ? sp(ns, n, deg < 0) : sp(ns, `[${fmt(deg)}deg]`));
    return true;
  };
  for (const [, nameRaw, argRaw] of fns) {
    const name = nameRaw.toLowerCase();
    const args = splitTop(argRaw, ",").map((a) => a.trim());
    let ok = false;
    switch (name) {
      case "translatex":
        ok = translate("x", args[0]);
        break;
      case "translatey":
        ok = translate("y", args[0]);
        break;
      case "translate":
      case "translate3d":
        ok = translate("x", args[0]) && (args[1] === undefined || translate("y", args[1]));
        break;
      case "scale":
        if (args.length === 1 || args[0] === args[1]) ok = scaleCls("scale", args[0]);
        else ok = scaleCls("scale-x", args[0]) && scaleCls("scale-y", args[1]);
        break;
      case "scalex":
        ok = scaleCls("scale-x", args[0]);
        break;
      case "scaley":
        ok = scaleCls("scale-y", args[0]);
        break;
      case "rotate":
      case "rotatez":
        ok = angle("rotate", args[0], [0, 1, 2, 3, 6, 12, 45, 90, 180]);
        break;
      case "skewx":
        ok = angle("skew-x", args[0], [0, 1, 2, 3, 6, 12]);
        break;
      case "skewy":
        ok = angle("skew-y", args[0], [0, 1, 2, 3, 6, 12]);
        break;
    }
    if (!ok) return isArbitraryable(s) ? [t("transform", `[transform:${arbInner(s)}]`)] : null;
  }
  return mergeTokens(out);
};

const ORIGINS = ["center", "top", "top right", "right", "bottom right", "bottom", "bottom left", "left", "top left"];
const transformOrigin: Mapper = (v, { o }) => {
  const s = norm(v).replace("right top", "top right").replace("left top", "top left").replace("right bottom", "bottom right").replace("left bottom", "bottom left");
  if (ORIGINS.includes(s)) return [t("origin", `origin-${s.replace(" ", "-")}`)];
  return isArbitraryable(v) ? [t("origin", `origin-${arb(v, o)}`)] : null;
};

const animation: Mapper = (v) => {
  const s = norm(v);
  if (s === "none") return [t("animate", "animate-none")];
  for (const name of ["spin", "ping", "pulse", "bounce"]) {
    if (new RegExp(`(^|\\s)${name}(\\s|$)`).test(s)) return [t("animate", `animate-${name}`)];
  }
  return null;
};

/* ------------------------------------------------------------------ */
/* Grid & flex                                                         */
/* ------------------------------------------------------------------ */

const gridTemplate =
  (ns: "grid-cols" | "grid-rows"): Mapper =>
  (v, { o }) => {
    const s = norm(v);
    if (s === "none") return [t(ns, `${ns}-none`)];
    if (s === "subgrid") return [t(ns, `${ns}-subgrid`)];
    const m = /^repeat\(\s*(\d+)\s*,\s*(minmax\(\s*0(px)?\s*,\s*1fr\s*\)|1fr)\s*\)$/.exec(s);
    if (m) {
      const n = parseInt(m[1], 10);
      if (o.version === 4 || n <= 12) return [t(ns, `${ns}-${n}`)];
    }
    return [t(ns, `${ns}-[${arbInner(v)}]`)];
  };

const gridLine =
  (ns: "col" | "row"): Mapper =>
  (v, { o }) => {
    const s = norm(v);
    if (s === "auto") return [t(ns, `${ns}-auto`)];
    if (s === "1 / -1") return [t(ns, `${ns}-span-full`)];
    const m = /^span (\d+)( \/ span \1)?$/.exec(s);
    if (m) {
      const n = parseInt(m[1], 10);
      if (o.version === 4 || n <= 12) return [t(ns, `${ns}-span-${n}`)];
    }
    return [t(ns, `${ns}-[${arbInner(v)}]`)];
  };

const gridEdge =
  (ns: string): Mapper =>
  (v, { o }) => {
    const s = norm(v);
    if (s === "auto") return [t(ns, `${ns}-auto`)];
    const n = parseInt(s, 10);
    if (String(n) === s && (o.version === 4 || (n >= 1 && n <= 13))) return [{ ...t(ns, `${ns}-${Math.abs(n)}`), neg: n < 0 }];
    return [t(ns, `${ns}-[${arbInner(v)}]`)];
  };

const flex: Mapper = (v, { o }) => {
  const s = norm(v);
  const map: Record<string, string> = {
    "1": "flex-1",
    "1 1 0%": "flex-1",
    "1 1 0": "flex-1",
    "1 1 0px": "flex-1",
    auto: "flex-auto",
    "1 1 auto": "flex-auto",
    initial: "flex-initial",
    "0 1 auto": "flex-initial",
    none: "flex-none",
    "0 0 auto": "flex-none",
  };
  if (map[s]) return [t("flex", map[s])];
  if (o.version === 4 && /^\d+$/.test(s)) return [t("flex", `flex-${s}`)];
  return [t("flex", `flex-[${arbInner(v)}]`)];
};

const growShrink =
  (ns: "grow" | "shrink"): Mapper =>
  (v) => {
    const s = norm(v);
    if (s === "1") return [t(ns, ns)];
    if (s === "0") return [t(ns, `${ns}-0`)];
    return /^\d+(\.\d+)?$/.test(s) ? [t(ns, `${ns}-[${s}]`)] : null;
  };

const order: Mapper = (v, { o }) => {
  const n = parseInt(norm(v), 10);
  if (Number.isNaN(n)) return null;
  if (n === 0) return [t("order", "order-none")];
  if (n <= -9999) return [t("order", "order-first")];
  if (n >= 9999) return [t("order", "order-last")];
  if (o.version === 4 || (n >= 1 && n <= 12)) return [{ ...t("order", `order-${Math.abs(n)}`), neg: n < 0 }];
  return [t("order", `order-[${n}]`)];
};

const zIndex: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "auto") return [t("z", "z-auto")];
  const n = parseInt(s, 10);
  if (String(n) !== s) return null;
  if (o.version === 4 || [0, 10, 20, 30, 40, 50].includes(Math.abs(n))) return [{ ...t("z", `z-${Math.abs(n)}`), neg: n < 0 }];
  return [t("z", `z-[${n}]`)];
};

const gap: Mapper = (v, { o }) => {
  const parts = splitTop(v, " ");
  if (parts.length > 2) return null;
  const [row, col = row] = parts.map((p) => spacing(p, o));
  if (!row || !col) return null;
  if (row.val === col.val) return [sp("gap", row.val)];
  return [sp("gap-y", row.val), sp("gap-x", col.val)];
};

const aspectRatio: Mapper = (v, { o }) => {
  const s = norm(v).replace(/\s*\/\s*/, "/");
  if (s === "auto") return [t("aspect", "aspect-auto")];
  if (s === "1" || s === "1/1") return [t("aspect", "aspect-square")];
  if (s === "16/9") return [t("aspect", "aspect-video")];
  if (/^\d+\/\d+$/.test(s)) return [t("aspect", o.version === 4 ? `aspect-${s}` : `aspect-[${s}]`)];
  return /^\d+(\.\d+)?$/.test(s) ? [t("aspect", `aspect-[${s}]`)] : null;
};

const columns: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "auto") return [t("columns", "columns-auto")];
  if (/^\d+$/.test(s)) return [t("columns", `columns-${s}`)];
  const r = spacing(s, o);
  return r ? [t("columns", `columns-${r.val}`)] : null;
};

const lineClamp: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "none") return [t("line-clamp", "line-clamp-none")];
  const n = parseInt(s, 10);
  if (String(n) !== s) return null;
  return [t("line-clamp", o.version === 4 || n <= 6 ? `line-clamp-${n}` : `line-clamp-[${n}]`)];
};

const content: Mapper = (v) => {
  const s = v.trim();
  if (norm(s) === "none") return [t("content", "content-none")];
  const inner = s.replace(/^"(.*)"$/, "'$1'").replace(/\s/g, "_");
  return [t("content", `content-[${inner}]`)];
};

const strokeWidth: Mapper = (v, { o }) => {
  const s = norm(v);
  if (/^\d+$/.test(s) && (o.version === 4 || Number(s) <= 2)) return [t("stroke-width", `stroke-${s}`)];
  return isArbitraryable(s) ? [t("stroke-width", `stroke-${arb(v, o, o.version === 3 ? "length" : undefined)}`)] : null;
};

const listStyle: Mapper = (v) => {
  const out: Token[] = [];
  for (const p of splitTop(norm(v), " ")) {
    if (["none", "disc", "decimal"].includes(p)) out.push(t("list-type", `list-${p}`));
    else if (p === "inside" || p === "outside") out.push(t("list-position", `list-${p}`));
    else return null;
  }
  return out;
};

const objectPosition: Mapper = (v, { o }) => {
  const p = position(v, o);
  if (p) return [t("object-position", `object-${p}`)];
  return isArbitraryable(v) ? [t("object-position", `object-[${arbInner(v)}]`)] : null;
};

const willChange: Mapper = (v) => {
  const s = norm(v);
  const map: Record<string, string> = {
    auto: "will-change-auto",
    "scroll-position": "will-change-scroll",
    contents: "will-change-contents",
    transform: "will-change-transform",
    opacity: "will-change-[opacity]",
  };
  return map[s] ? [t("will-change", map[s])] : [t("will-change", `will-change-[${arbInner(v)}]`)];
};

const overflowWrap: Mapper = (v, { o }) => {
  const s = norm(v);
  if (s === "break-word") return [t("overflow-wrap", o.version === 4 ? "wrap-break-word" : "break-words")];
  if (s === "anywhere") return [t("overflow-wrap", o.version === 4 ? "wrap-anywhere" : "[overflow-wrap:anywhere]")];
  if (s === "normal") return [t("overflow-wrap", o.version === 4 ? "wrap-normal" : "break-normal")];
  return null;
};

const ignore: Mapper = () => [];

const display = kw("display", {
  block: "block",
  "inline-block": "inline-block",
  inline: "inline",
  flex: "flex",
  "inline-flex": "inline-flex",
  grid: "grid",
  "inline-grid": "inline-grid",
  none: "hidden",
  contents: "contents",
  table: "table",
  "table-row": "table-row",
  "table-cell": "table-cell",
  "flow-root": "flow-root",
  "list-item": "list-item",
  "-webkit-box": "",
});

const ALIGN: Record<string, string> = {
  "flex-start": "start",
  start: "start",
  "flex-end": "end",
  end: "end",
  center: "center",
  baseline: "baseline",
  stretch: "stretch",
  "space-between": "between",
  "space-around": "around",
  "space-evenly": "evenly",
  normal: "normal",
  auto: "auto",
};

const alignProp = (group: string, prefix: string, allowed: string[]): Mapper =>
  kw(
    group,
    Object.fromEntries(
      Object.entries(ALIGN)
        .filter(([, v]) => allowed.includes(v))
        .map(([k, v]) => [k, `${prefix}-${v}`]),
    ),
  );

const CURSORS = [
  "auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress",
  "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize",
  "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize",
  "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out",
];

const BLEND = [
  "normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light",
  "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-lighter",
];

/**
 * Tabela de propriedades. A ordem das chaves define a ordem de exibição
 * (layout → flex/grid → espaçamento → dimensões → tipografia → fundo → bordas → efeitos → interatividade).
 */
export const MAPPERS: Record<string, Mapper> = {
  // Layout
  "box-sizing": kw("box-sizing", { "border-box": "box-border", "content-box": "box-content" }),
  display,
  position: same("position", "", ["static", "fixed", "absolute", "relative", "sticky"]),
  inset: boxShorthand(["top", "right", "bottom", "left"], { neg: true, auto: true, fractions: true }),
  "inset-inline": pairShorthand("left", "right", { neg: true, auto: true, fractions: true }),
  "inset-block": pairShorthand("top", "bottom", { neg: true, auto: true, fractions: true }),
  top: spacingProp("top", { neg: true, auto: true, fractions: true }),
  right: spacingProp("right", { neg: true, auto: true, fractions: true }),
  bottom: spacingProp("bottom", { neg: true, auto: true, fractions: true }),
  left: spacingProp("left", { neg: true, auto: true, fractions: true }),
  "z-index": zIndex,
  float: kw("float", { left: "float-left", right: "float-right", none: "float-none", "inline-start": "float-start", "inline-end": "float-end" }),
  clear: kw("clear", { left: "clear-left", right: "clear-right", both: "clear-both", none: "clear-none" }),
  isolation: kw("isolation", { isolate: "isolate", auto: "isolation-auto" }),
  visibility: kw("visibility", { visible: "visible", hidden: "invisible", collapse: "collapse" }),
  overflow: (v) => {
    const parts = splitTop(norm(v), " ");
    const ok = ["auto", "hidden", "visible", "scroll", "clip"];
    if (!parts.every((p) => ok.includes(p))) return null;
    if (parts.length === 1 || parts[0] === parts[1]) return [t("overflow", `overflow-${parts[0]}`)];
    return [t("overflow-x", `overflow-x-${parts[0]}`), t("overflow-y", `overflow-y-${parts[1]}`)];
  },
  "overflow-x": same("overflow-x", "overflow-x-", ["auto", "hidden", "visible", "scroll", "clip"]),
  "overflow-y": same("overflow-y", "overflow-y-", ["auto", "hidden", "visible", "scroll", "clip"]),
  "overscroll-behavior": same("overscroll", "overscroll-", ["auto", "contain", "none"]),
  "object-fit": same("object-fit", "object-", ["contain", "cover", "fill", "none", "scale-down"]),
  "object-position": objectPosition,
  "aspect-ratio": aspectRatio,
  columns,

  // Flexbox & Grid
  flex,
  "flex-direction": kw("flex-direction", { row: "flex-row", "row-reverse": "flex-row-reverse", column: "flex-col", "column-reverse": "flex-col-reverse" }),
  "flex-wrap": kw("flex-wrap", { wrap: "flex-wrap", "wrap-reverse": "flex-wrap-reverse", nowrap: "flex-nowrap" }),
  "flex-flow": (v, ctx) => {
    const out: Token[] = [];
    for (const p of splitTop(v, " ")) {
      const r = MAPPERS["flex-direction"](p, ctx, "") ?? MAPPERS["flex-wrap"](p, ctx, "");
      if (!r) return null;
      out.push(...r);
    }
    return out;
  },
  "flex-grow": growShrink("grow"),
  "flex-shrink": growShrink("shrink"),
  "flex-basis": spacingProp("basis", { auto: true, fractions: true }),
  order,
  "grid-template-columns": gridTemplate("grid-cols"),
  "grid-template-rows": gridTemplate("grid-rows"),
  "grid-column": gridLine("col"),
  "grid-column-start": gridEdge("col-start"),
  "grid-column-end": gridEdge("col-end"),
  "grid-row": gridLine("row"),
  "grid-row-start": gridEdge("row-start"),
  "grid-row-end": gridEdge("row-end"),
  "grid-auto-flow": kw("grid-flow", { row: "grid-flow-row", column: "grid-flow-col", dense: "grid-flow-dense", "row dense": "grid-flow-row-dense", "column dense": "grid-flow-col-dense" }),
  "grid-auto-columns": kw("auto-cols", { auto: "auto-cols-auto", "min-content": "auto-cols-min", "max-content": "auto-cols-max", "minmax(0, 1fr)": "auto-cols-fr", "1fr": "auto-cols-fr" }),
  "grid-auto-rows": kw("auto-rows", { auto: "auto-rows-auto", "min-content": "auto-rows-min", "max-content": "auto-rows-max", "minmax(0, 1fr)": "auto-rows-fr", "1fr": "auto-rows-fr" }),
  gap,
  "grid-gap": gap,
  "row-gap": spacingProp("gap-y", {}),
  "column-gap": spacingProp("gap-x", {}),
  "justify-content": alignProp("justify-content", "justify", ["start", "end", "center", "between", "around", "evenly", "stretch", "normal"]),
  "justify-items": alignProp("justify-items", "justify-items", ["start", "end", "center", "stretch"]),
  "justify-self": alignProp("justify-self", "justify-self", ["auto", "start", "end", "center", "stretch"]),
  "align-content": alignProp("align-content", "content", ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "normal"]),
  "align-items": alignProp("align-items", "items", ["start", "end", "center", "baseline", "stretch"]),
  "align-self": alignProp("align-self", "self", ["auto", "start", "end", "center", "stretch", "baseline"]),
  "place-content": alignProp("place-content", "place-content", ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline"]),
  "place-items": alignProp("place-items", "place-items", ["start", "end", "center", "stretch", "baseline"]),
  "place-self": alignProp("place-self", "place-self", ["auto", "start", "end", "center", "stretch"]),

  // Espaçamento
  padding: boxShorthand(["pt", "pr", "pb", "pl"], {}),
  "padding-top": spacingProp("pt", {}),
  "padding-right": spacingProp("pr", {}),
  "padding-bottom": spacingProp("pb", {}),
  "padding-left": spacingProp("pl", {}),
  "padding-inline": pairShorthand("pl", "pr", {}),
  "padding-block": pairShorthand("pt", "pb", {}),
  "padding-inline-start": spacingProp("ps", {}),
  "padding-inline-end": spacingProp("pe", {}),
  margin: boxShorthand(["mt", "mr", "mb", "ml"], { neg: true, auto: true }),
  "margin-top": spacingProp("mt", { neg: true, auto: true }),
  "margin-right": spacingProp("mr", { neg: true, auto: true }),
  "margin-bottom": spacingProp("mb", { neg: true, auto: true }),
  "margin-left": spacingProp("ml", { neg: true, auto: true }),
  "margin-inline": pairShorthand("ml", "mr", { neg: true, auto: true }),
  "margin-block": pairShorthand("mt", "mb", { neg: true, auto: true }),
  "margin-inline-start": spacingProp("ms", { neg: true, auto: true }),
  "margin-inline-end": spacingProp("me", { neg: true, auto: true }),
  "scroll-margin": boxShorthand(["scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml"], { neg: true }),
  "scroll-margin-top": spacingProp("scroll-mt", { neg: true }),
  "scroll-padding": boxShorthand(["scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl"], {}),
  "scroll-padding-top": spacingProp("scroll-pt", {}),

  // Dimensões
  width: sizeProp("w"),
  "min-width": sizeProp("min-w"),
  "max-width": sizeProp("max-w"),
  height: sizeProp("h"),
  "min-height": sizeProp("min-h"),
  "max-height": sizeProp("max-h"),
  "inline-size": sizeProp("w"),
  "block-size": sizeProp("h"),

  // Tipografia
  "font-family": fontFamily,
  "font-size": fontSize,
  "-webkit-font-smoothing": kw("smoothing", { antialiased: "antialiased", auto: "subpixel-antialiased", "subpixel-antialiased": "subpixel-antialiased" }),
  "-moz-osx-font-smoothing": kw("smoothing", { grayscale: "antialiased", auto: "subpixel-antialiased" }),
  "font-style": kw("font-style", { italic: "italic", normal: "not-italic", oblique: "italic" }),
  "font-weight": fontWeight,
  "font-variant-numeric": kw("numeric", { "tabular-nums": "tabular-nums", "proportional-nums": "proportional-nums", "lining-nums": "lining-nums", "oldstyle-nums": "oldstyle-nums", "slashed-zero": "slashed-zero", ordinal: "ordinal", normal: "normal-nums" }),
  "letter-spacing": letterSpacing,
  "-webkit-line-clamp": lineClamp,
  "line-clamp": lineClamp,
  "-webkit-box-orient": ignore,
  "line-height": lineHeight,
  "list-style": listStyle,
  "list-style-type": listStyle,
  "list-style-position": listStyle,
  "text-align": same("text-align", "text-", ["left", "center", "right", "justify", "start", "end"]),
  color: colorProp("text-color", "text"),
  "-webkit-text-fill-color": colorProp("text-color", "text"),
  "text-decoration": textDecoration,
  "text-decoration-line": textDecoration,
  "text-decoration-color": colorProp("decoration-color", "decoration"),
  "text-decoration-style": same("decoration-style", "decoration-", ["solid", "double", "dotted", "dashed", "wavy"]),
  "text-decoration-thickness": decorationThickness,
  "text-underline-offset": underlineOffset,
  "text-transform": kw("text-transform", { uppercase: "uppercase", lowercase: "lowercase", capitalize: "capitalize", none: "normal-case" }),
  "text-overflow": kw("text-overflow", { ellipsis: "text-ellipsis", clip: "text-clip" }),
  "text-wrap": kw("text-wrap", { wrap: "text-wrap", nowrap: "text-nowrap", balance: "text-balance", pretty: "text-pretty" }),
  "text-indent": spacingProp("indent", { neg: true }),
  "vertical-align": same("align", "align-", ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super"]),
  "white-space": same("whitespace", "whitespace-", ["normal", "nowrap", "pre", "pre-line", "pre-wrap", "break-spaces"]),
  "word-break": kw("word-break", { "break-all": "break-all", "keep-all": "break-keep", normal: "break-normal" }),
  "overflow-wrap": overflowWrap,
  "word-wrap": overflowWrap,
  hyphens: same("hyphens", "hyphens-", ["none", "manual", "auto"]),
  content,

  // Fundos
  background,
  "background-color": bgColor,
  "background-image": bgImage,
  "background-size": bgSize,
  "background-position": bgPosition,
  "background-repeat": bgRepeat,
  "background-attachment": same("bg-attachment", "bg-", ["fixed", "local", "scroll"]),
  "background-clip": kw("bg-clip", { "border-box": "bg-clip-border", "padding-box": "bg-clip-padding", "content-box": "bg-clip-content", text: "bg-clip-text" }),
  "background-origin": kw("bg-origin", { "border-box": "bg-origin-border", "padding-box": "bg-origin-padding", "content-box": "bg-origin-content" }),

  // Bordas
  border: borderShorthand(""),
  "border-top": borderShorthand("top"),
  "border-right": borderShorthand("right"),
  "border-bottom": borderShorthand("bottom"),
  "border-left": borderShorthand("left"),
  "border-width": borderWidth,
  "border-top-width": sideWidth("top"),
  "border-right-width": sideWidth("right"),
  "border-bottom-width": sideWidth("bottom"),
  "border-left-width": sideWidth("left"),
  "border-style": kw("border-style", { solid: "border-solid", dashed: "border-dashed", dotted: "border-dotted", double: "border-double", hidden: "border-hidden", none: "border-none" }),
  "border-color": borderColor,
  "border-top-color": colorProp("border-t-color", "border-t"),
  "border-right-color": colorProp("border-r-color", "border-r"),
  "border-bottom-color": colorProp("border-b-color", "border-b"),
  "border-left-color": colorProp("border-l-color", "border-l"),
  "border-radius": borderRadius,
  "border-top-left-radius": cornerRadius("rounded-tl"),
  "border-top-right-radius": cornerRadius("rounded-tr"),
  "border-bottom-right-radius": cornerRadius("rounded-br"),
  "border-bottom-left-radius": cornerRadius("rounded-bl"),
  "border-collapse": kw("border-collapse", { collapse: "border-collapse", separate: "border-separate" }),
  outline,
  "outline-width": outlineWidth,
  "outline-style": kw("outline-style", { solid: "outline", dashed: "outline-dashed", dotted: "outline-dotted", double: "outline-double", none: "outline-none" }),
  "outline-color": colorProp("outline-color", "outline"),
  "outline-offset": outlineOffset,

  // Efeitos
  "box-shadow": boxShadow,
  opacity,
  "mix-blend-mode": same("mix-blend", "mix-blend-", BLEND),
  "background-blend-mode": same("bg-blend", "bg-blend-", BLEND),
  filter: (v, { o }) => filterTokens(v, o, ""),
  "backdrop-filter": (v, { o }) => filterTokens(v, o, "backdrop-"),

  // Transições & animações
  transition,
  "transition-property": transitionProperty,
  "transition-duration": transitionDuration("duration"),
  "transition-timing-function": transitionTiming,
  "transition-delay": transitionDuration("delay"),
  animation,
  transform,
  "transform-origin": transformOrigin,

  // Interatividade
  "accent-color": colorProp("accent", "accent", { auto: "accent-auto" }),
  appearance: kw("appearance", { none: "appearance-none", auto: "appearance-auto" }),
  "caret-color": colorProp("caret", "caret"),
  cursor: same("cursor", "cursor-", CURSORS),
  "pointer-events": kw("pointer-events", { none: "pointer-events-none", auto: "pointer-events-auto" }),
  resize: kw("resize", { none: "resize-none", both: "resize", vertical: "resize-y", horizontal: "resize-x" }),
  "scroll-behavior": kw("scroll-behavior", { smooth: "scroll-smooth", auto: "scroll-auto" }),
  "scroll-snap-type": kw("snap-type", { none: "snap-none", "x mandatory": "snap-x snap-mandatory", "y mandatory": "snap-y snap-mandatory", "x proximity": "snap-x snap-proximity", "y proximity": "snap-y snap-proximity", "both mandatory": "snap-both snap-mandatory" }),
  "scroll-snap-align": kw("snap-align", { start: "snap-start", end: "snap-end", center: "snap-center", none: "snap-align-none" }),
  "touch-action": same("touch", "touch-", ["auto", "none", "pan-x", "pan-y", "manipulation", "pinch-zoom"]),
  "user-select": same("select", "select-", ["none", "text", "all", "auto"]),
  "will-change": willChange,
  "table-layout": kw("table-layout", { auto: "table-auto", fixed: "table-fixed" }),

  // SVG
  fill: colorProp("fill", "fill", { none: "fill-none" }),
  stroke: colorProp("stroke", "stroke", { none: "stroke-none" }),
  "stroke-width": strokeWidth,
};

export const PROPERTY_ORDER: Record<string, number> = Object.fromEntries(
  Object.keys(MAPPERS).map((k, i) => [k, i]),
);

/** Remove prefixos de fornecedor quando existir equivalente padrão. */
export function resolveMapper(prop: string): { mapper?: Mapper; prop: string } {
  if (MAPPERS[prop]) return { mapper: MAPPERS[prop], prop };
  const stripped = prop.replace(/^-(webkit|moz|ms|o)-/, "");
  if (stripped !== prop && MAPPERS[stripped]) return { mapper: MAPPERS[stripped], prop: stripped };
  return { prop };
}

export const SUPPORTED_PROPERTY_COUNT = Object.keys(MAPPERS).length;
