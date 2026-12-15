import type { Token } from "./types";

/** Cria um token com namespace/valor (participa da mesclagem de eixos). */
export const sp = (ns: string, val: string, neg?: boolean): Token => ({
  group: ns,
  cls: val === "" ? ns : `${ns}-${val}`,
  ns,
  val,
  neg: neg || undefined,
});

const sides = (ns: string): Array<[string, string, string]> => [
  [`${ns}t`, `${ns}b`, `${ns}y`],
  [`${ns}l`, `${ns}r`, `${ns}x`],
  [`${ns}x`, `${ns}y`, ns],
];

/** [a, b, alvo]: se a e b têm o mesmo valor, viram `alvo`. */
export const MERGE_RULES: Array<[string, string, string]> = [
  ...sides("p"),
  ...sides("m"),
  ...sides("scroll-p"),
  ...sides("scroll-m"),
  ["top", "bottom", "inset-y"],
  ["left", "right", "inset-x"],
  ["inset-x", "inset-y", "inset"],
  ["border-t", "border-b", "border-y"],
  ["border-l", "border-r", "border-x"],
  ["border-x", "border-y", "border"],
  ["rounded-tl", "rounded-tr", "rounded-t"],
  ["rounded-bl", "rounded-br", "rounded-b"],
  ["rounded-t", "rounded-b", "rounded"],
  ["rounded-tl", "rounded-bl", "rounded-l"],
  ["rounded-tr", "rounded-br", "rounded-r"],
  ["rounded-l", "rounded-r", "rounded"],
  ["gap-x", "gap-y", "gap"],
  ["scale-x", "scale-y", "scale"],
  ["w", "h", "size"],
];

const EXTRA_COVERS: Record<string, string[]> = {
  "border-color": ["border-t-color", "border-r-color", "border-b-color", "border-l-color", "border-x-color", "border-y-color"],
  overflow: ["overflow-x", "overflow-y"],
  overscroll: ["overscroll-x", "overscroll-y"],
  flex: ["grow", "shrink", "basis"],
  "bg-image": ["from", "via", "to"],
};

const coverCache = new Map<string, Set<string>>();

/** Grupos sobrescritos quando `group` é aplicado depois (ex.: `p` cobre `pt`, `px`…). */
export function coveredGroups(group: string): Set<string> {
  const cached = coverCache.get(group);
  if (cached) return cached;
  const out = new Set<string>([group]);
  for (const [a, b, target] of MERGE_RULES) {
    if (target === group && target !== "size") {
      for (const g of coveredGroups(a)) out.add(g);
      for (const g of coveredGroups(b)) out.add(g);
    }
  }
  for (const g of EXTRA_COVERS[group] ?? []) out.add(g);
  coverCache.set(group, out);
  return out;
}

/** Mescla eixos: pt+pb → py, px+py → p, w+h → size… (mesmas variantes). */
export function mergeTokens(tokens: Token[], allowSize = true): Token[] {
  const list = [...tokens];
  let changed = true;
  while (changed) {
    changed = false;
    for (const [a, b, target] of MERGE_RULES) {
      if (target === "size" && !allowSize) continue;
      const ia = list.findIndex((t) => t.ns === a);
      const ib = list.findIndex((t) => t.ns === b);
      if (ia < 0 || ib < 0) continue;
      const ta = list[ia];
      const tb = list[ib];
      if (ta.val !== tb.val || !!ta.neg !== !!tb.neg || ta.val === undefined) continue;
      // `size-auto` não existe no v3 — só mescla valores normais
      if (target === "size" && ["screen", "auto", "min", "max", "fit"].includes(ta.val)) continue;
      const merged = { ...sp(target, ta.val, ta.neg), order: ta.order };
      list[ia] = merged;
      list.splice(ib, 1);
      changed = true;
    }
  }
  return list;
}

/** Classes padrão que são redundantes por causa do preflight do Tailwind. */
export const REDUNDANT_DEFAULTS = new Set(["border-solid", "flex-row", "flex-nowrap"]);

const VARIANT_ORDER = [
  "group-hover",
  "group-focus",
  "group-focus-within",
  "group-active",
  "peer-hover",
  "peer-focus",
  "peer-checked",
  "peer-invalid",
  "peer-placeholder-shown",
  "first",
  "last",
  "only",
  "odd",
  "even",
  "visited",
  "target",
  "open",
  "checked",
  "empty",
  "focus-within",
  "hover",
  "focus",
  "focus-visible",
  "active",
  "disabled",
  "invalid",
  "required",
  "placeholder-shown",
  "read-only",
  "placeholder",
  "file",
  "marker",
  "selection",
  "first-line",
  "first-letter",
  "backdrop",
  "before",
  "after",
  "motion-safe",
  "motion-reduce",
  "dark",
  "print",
  "portrait",
  "landscape",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "max-2xl",
  "max-xl",
  "max-lg",
  "max-md",
  "max-sm",
];

export function variantRank(variants: string[]): number {
  if (!variants.length) return -1;
  let rank = 0;
  for (const v of variants) {
    const i = VARIANT_ORDER.indexOf(v);
    rank = Math.max(rank, i < 0 ? VARIANT_ORDER.length : i);
  }
  return rank * 10 + variants.length;
}
