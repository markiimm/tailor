/** Pseudo-classes/elementos que viram variantes Tailwind. */
export const PSEUDO_VARIANTS: Record<string, string> = {
  ":hover": "hover",
  ":focus": "focus",
  ":focus-visible": "focus-visible",
  ":focus-within": "focus-within",
  ":active": "active",
  ":visited": "visited",
  ":disabled": "disabled",
  ":enabled": "enabled",
  ":checked": "checked",
  ":indeterminate": "indeterminate",
  ":required": "required",
  ":invalid": "invalid",
  ":valid": "valid",
  ":read-only": "read-only",
  ":placeholder-shown": "placeholder-shown",
  ":empty": "empty",
  ":target": "target",
  ":open": "open",
  ":first-child": "first",
  ":last-child": "last",
  ":only-child": "only",
  ":first-of-type": "first-of-type",
  ":last-of-type": "last-of-type",
  ":nth-child(odd)": "odd",
  ":nth-child(2n+1)": "odd",
  ":nth-child(even)": "even",
  ":nth-child(2n)": "even",
  "::before": "before",
  ":before": "before",
  "::after": "after",
  ":after": "after",
  "::placeholder": "placeholder",
  "::selection": "selection",
  "::marker": "marker",
  "::file-selector-button": "file",
  "::first-line": "first-line",
  "::first-letter": "first-letter",
  "::backdrop": "backdrop",
};

const PARENT_STATES = ["hover", "focus", "focus-within", "focus-visible", "active", "checked", "disabled", "invalid", "placeholder-shown"];

export interface SelectorInfo {
  base: string;
  variants: string[];
  /** Seletor que precisa receber `group` ou `peer` */
  marker?: { selector: string; cls: "group" | "peer" };
}

/** Separa `.btn:hover::before` em base `.btn` + variantes `[hover, before]`. */
export function analyzeSelector(selector: string): SelectorInfo {
  let s = selector.trim().replace(/\s+/g, " ").replace(/\s*([>+~])\s*/g, " $1 ");
  const variants: string[] = [];
  if (s.includes(",")) return { base: s, variants };

  for (;;) {
    const m = /(::?[a-z-]+(?:\([^()]*\))?)$/i.exec(s);
    if (!m) break;
    const v = PSEUDO_VARIANTS[m[1].toLowerCase().replace(/\s+/g, "")];
    if (!v) break;
    const rest = s.slice(0, -m[1].length);
    if (!rest.trim() || /[\s>+~]$/.test(rest)) break;
    variants.unshift(v);
    s = rest;
  }

  // `.card:hover .title` → group-hover ;  `.input:focus + .label` → peer-focus
  const re = new RegExp(`^(.*?[^\\s>+~])(${PARENT_STATES.map((p) => `:${p}`).join("|")})( > | \\+ | ~ | )(.+)$`, "i");
  const m = re.exec(s);
  if (m && !m[4].includes(":")) {
    const [, anc, state, comb, rest] = m;
    const isPeer = comb.trim() === "+" || comb.trim() === "~";
    const kind = isPeer ? "peer" : "group";
    variants.unshift(`${kind}-${state.slice(1).toLowerCase()}`);
    s = `${anc}${comb}${rest}`;
    return { base: s, variants, marker: { selector: anc.trim(), cls: kind } };
  }
  return { base: s, variants };
}

/** Resolve seletores aninhados (`&`). */
export function resolveNested(parent: string | null, child: string): string {
  if (!parent) return child;
  const ps = splitSelectors(parent);
  const cs = splitSelectors(child);
  const out: string[] = [];
  for (const p of ps) {
    for (const c of cs) out.push(c.includes("&") ? c.replace(/&/g, p) : `${p} ${c}`);
  }
  return out.join(", ");
}

export function splitSelectors(sel: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of sel) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const SCREENS: Array<[string, number]> = [
  ["sm", 640],
  ["md", 768],
  ["lg", 1024],
  ["xl", 1280],
  ["2xl", 1536],
];

function toPx(num: string, unit: string): number {
  const n = parseFloat(num);
  return unit === "em" || unit === "rem" ? n * 16 : n;
}

/** `@media (min-width: 768px)` → `["md"]`. Retorna null se não for suportado. */
export function mediaVariants(params: string): string[] | null {
  const p = params.toLowerCase().replace(/\s+/g, " ").trim();
  if (p === "print") return ["print"];
  const out: string[] = [];
  const conditions = p
    .replace(/^only /, "")
    .split(/ and /)
    .map((c) => c.trim())
    .filter((c) => c && c !== "screen" && c !== "all");
  for (const c of conditions) {
    let m = /^\(\s*min-width\s*:\s*([\d.]+)(px|em|rem)\s*\)$/.exec(c) ?? /^\(\s*width\s*>=\s*([\d.]+)(px|em|rem)\s*\)$/.exec(c);
    if (m) {
      const px = toPx(m[1], m[2]);
      const s = SCREENS.find(([, v]) => v === px);
      out.push(s ? s[0] : `min-[${px}px]`);
      continue;
    }
    m = /^\(\s*max-width\s*:\s*([\d.]+)(px|em|rem)\s*\)$/.exec(c) ?? /^\(\s*width\s*<\s*([\d.]+)(px|em|rem)\s*\)$/.exec(c);
    if (m) {
      const px = toPx(m[1], m[2]);
      const s = SCREENS.find(([, v]) => v === px || v - 1 === px || v - 0.02 === px);
      out.push(s ? `max-${s[0]}` : `max-[${px}px]`);
      continue;
    }
    if (/^\(\s*prefers-color-scheme\s*:\s*dark\s*\)$/.test(c)) {
      out.push("dark");
      continue;
    }
    if (/^\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)$/.test(c)) {
      out.push("motion-reduce");
      continue;
    }
    if (/^\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)$/.test(c)) {
      out.push("motion-safe");
      continue;
    }
    m = /^\(\s*orientation\s*:\s*(portrait|landscape)\s*\)$/.exec(c);
    if (m) {
      out.push(m[1]);
      continue;
    }
    if (c === "print") {
      out.push("print");
      continue;
    }
    return null;
  }
  return out;
}

const TAG_HINTS: Array<[RegExp, string]> = [
  [/(^|-)(btn|button|cta|submit)($|-)/, "button"],
  [/(^|-)(input|field-input|textarea-input)($|-)/, "input"],
  [/(^|-)(nav|navbar|navigation)$/, "nav"],
  [/(^|-)(link)($|-)/, "a"],
  [/(^|-)(title|heading|headline)($|-)/, "h2"],
  [/(^|-)(label)($|-)/, "label"],
  [/(^|-)(form)$/, "form"],
  [/(^|-)(list|features|menu)$/, "ul"],
  [/(^|-)(item)$/, "li"],
  [/(^|-)(text|desc|description|subtitle|caption|price|paragraph)($|-)/, "p"],
  [/(^|-)(footer)$/, "footer"],
  [/(^|-)(header)$/, "header"],
  [/(^|-)(section|hero)$/, "section"],
  [/(^|-)(badge|tag|chip|period)($|-)/, "span"],
];

/** Classe principal e tag sugerida do último composto do seletor. */
export function selectorKey(base: string): { key?: string; tag: string } {
  const compounds = base.split(/\s*[>+~]\s*|\s+/).filter(Boolean);
  const last = compounds[compounds.length - 1] ?? "";
  const key = /\.([\w-]+)/.exec(last)?.[1];
  const tag = /^[a-z][a-z0-9]*/i.exec(last)?.[0]?.toLowerCase();
  if (tag) return { key, tag };
  if (key) {
    const hint = TAG_HINTS.find(([re]) => re.test(key.toLowerCase()));
    if (hint) return { key, tag: hint[1] };
  }
  return { key, tag: "div" };
}
