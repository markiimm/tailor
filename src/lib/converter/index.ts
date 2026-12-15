import { parse, type ChildNode, type Container, type CssSyntaxError, type Declaration } from "postcss";
import type { ConvertOptions, ConvertResult, RuleResult, Token, Unsupported } from "./types";
import { coveredGroups, mergeTokens, REDUNDANT_DEFAULTS, variantRank } from "./optimize";
import { PROPERTY_ORDER, resolveMapper, t } from "./properties";
import { analyzeSelector, mediaVariants, resolveNested, selectorKey } from "./selectors";
import { arbInner, isArbitraryable } from "./values";

export * from "./types";
export { SUPPORTED_PROPERTY_COUNT } from "./properties";

interface Entry {
  token: Token;
  variants: string[];
  important: boolean;
}

interface Group {
  selector: string;
  entries: Entry[];
  line?: number;
}

const variantKey = (e: Entry) => `${e.variants.join(":")}|${e.important ? 1 : 0}`;

/** Renderiza um token com variantes, prefixo e `!important`. */
export function renderClass(e: Entry, o: ConvertOptions): string {
  const p = o.prefix.trim().replace(/[-:]+$/, "");
  const neg = e.token.neg ? "-" : "";
  if (o.version === 3) {
    const body = `${e.important ? "!" : ""}${neg}${p ? `${p}-` : ""}${e.token.cls}`;
    return [...e.variants, body].join(":");
  }
  const body = `${neg}${e.token.cls}${e.important ? "!" : ""}`;
  return [...(p ? [p] : []), ...e.variants, body].join(":");
}

const UNSUPPORTED_REASONS: Record<string, string> = {
  font: "Shorthand `font` não é mapeado — use font-size, font-weight e line-height separados.",
  "text-shadow": "Sem utilidade equivalente em todas as versões do Tailwind.",
  animation: "Animações customizadas precisam ser registradas no tema (@theme / keyframes).",
  "grid-template-areas": "Áreas nomeadas não têm utilidade nativa.",
  "grid-area": "Áreas nomeadas não têm utilidade nativa.",
  clip: "Propriedade obsoleta.",
  zoom: "Propriedade não padronizada.",
};

function optimizeEntries(entries: Entry[]): Entry[] {
  const buckets = new Map<string, Entry[]>();
  for (const e of entries) {
    const k = variantKey(e);
    buckets.set(k, [...(buckets.get(k) ?? []), e]);
  }
  const out: Entry[] = [];
  for (const bucket of buckets.values()) {
    const { variants, important } = bucket[0];
    let tokens = mergeTokens(bucket.map((b) => b.token));
    if (!variants.length) tokens = tokens.filter((tk) => !REDUNDANT_DEFAULTS.has(tk.cls));
    const seen = new Set<string>();
    for (const token of tokens) {
      const id = `${token.neg ? "-" : ""}${token.cls}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ token, variants, important });
    }
  }
  return out
    .map((e, i) => ({ e, i }))
    .sort(
      (a, b) =>
        variantRank(a.e.variants) - variantRank(b.e.variants) ||
        a.e.variants.join(":").localeCompare(b.e.variants.join(":")) ||
        (a.e.token.order ?? 999) - (b.e.token.order ?? 999) ||
        a.i - b.i,
    )
    .map(({ e }) => e);
}

export function convert(css: string, o: ConvertOptions): ConvertResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const groups = new Map<string, Group>();
  const unsupported: Unsupported[] = [];
  let declarationCount = 0;
  let convertedCount = 0;

  const finish = (partial: Partial<ConvertResult>): ConvertResult => ({
    rules: [],
    unsupported,
    classCount: 0,
    declarationCount,
    convertedCount,
    time: (typeof performance !== "undefined" ? performance.now() : Date.now()) - start,
    ...partial,
  });

  let root;
  try {
    root = parse(css);
  } catch (err) {
    const e = err as CssSyntaxError;
    return finish({ error: { message: e.reason ?? String(err), line: e.line, column: e.column } });
  }

  const getGroup = (selector: string, line?: number) => {
    let g = groups.get(selector);
    if (!g) {
      g = { selector, entries: [], line };
      groups.set(selector, g);
    }
    return g;
  };

  const addEntry = (g: Group, e: Entry) => {
    if (o.optimize) {
      const covered = coveredGroups(e.token.group);
      const k = variantKey(e);
      g.entries = g.entries.filter((x) => !(variantKey(x) === k && covered.has(x.token.group)));
    }
    g.entries.push(e);
  };

  const handleDecl = (decl: Declaration, selector: string | null, media: string[]) => {
    declarationCount++;
    const line = decl.source?.start?.line;
    const column = decl.source?.start?.column;
    const rawProp = decl.prop.trim();
    const prop = rawProp.startsWith("--") ? rawProp : rawProp.toLowerCase();
    const value = decl.value.trim();
    if (!selector) {
      unsupported.push({ property: prop, value, selector: "(raiz)", line, column, reason: "Declaração fora de um seletor." });
      return;
    }
    const info = analyzeSelector(selector);
    if (info.marker) getGroup(info.marker.selector, line);
    const g = getGroup(info.base, line);
    if (info.marker) {
      const mg = getGroup(info.marker.selector, line);
      if (!mg.entries.some((e) => e.token.cls === info.marker!.cls && !e.variants.length)) {
        mg.entries.unshift({ token: { ...t(`marker-${info.marker.cls}`, info.marker.cls), order: -1 }, variants: [], important: false });
      }
    }
    const variants = [...media, ...info.variants];
    const important = o.important && !!decl.important;

    let tokens: Token[] | null = null;
    let reason = UNSUPPORTED_REASONS[prop] ?? "Propriedade sem utilidade Tailwind equivalente.";
    let order = 999;

    if (prop.startsWith("--")) {
      tokens = [t(`var:${prop}`, `[${prop}:${arbInner(value)}]`)];
      order = -0.5;
    } else {
      const { mapper, prop: resolved } = resolveMapper(prop);
      order = PROPERTY_ORDER[resolved] ?? 999;
      if (mapper) {
        tokens = mapper(value, { o }, resolved);
        if (!tokens) reason = UNSUPPORTED_REASONS[prop] ?? `Valor "${value}" não tem equivalente direto.`;
      }
    }

    if (tokens === null) {
      const canFallback = o.valueMode === "arbitrary" && /^-?[a-z][\w-]*$/i.test(prop) && (isArbitraryable(value) || /^[\w\s-]+$/.test(value));
      const fallback = canFallback ? `[${prop}:${arbInner(value)}]` : undefined;
      unsupported.push({ property: prop, value, selector: info.base, line, column, reason, fallback });
      if (fallback) addEntry(g, { token: { ...t(`prop:${prop}`, fallback), order: 998 }, variants, important });
      return;
    }

    convertedCount++;
    for (const token of tokens) addEntry(g, { token: { ...token, order }, variants, important });
  };

  const walk = (container: Container<ChildNode>, selector: string | null, media: string[]) => {
    container.each((node) => {
      if (node.type === "decl") handleDecl(node, selector, media);
      else if (node.type === "rule") walk(node, resolveNested(selector, node.selector), media);
      else if (node.type === "atrule") {
        const name = node.name.toLowerCase();
        if (name === "media") {
          const mv = mediaVariants(node.params);
          if (!mv) {
            unsupported.push({
              property: `@media ${node.params}`,
              value: "",
              selector: selector ?? "(raiz)",
              line: node.source?.start?.line,
              reason: "Media query sem variante Tailwind equivalente.",
            });
            return;
          }
          walk(node, selector, [...media, ...mv]);
        } else if (name === "layer" || name === "supports" || name === "scope") {
          walk(node, selector, media);
        } else if (name === "import" || name === "charset" || name === "tailwind") {
          // ignora silenciosamente
        } else {
          unsupported.push({
            property: `@${name}`,
            value: node.params,
            selector: selector ?? "(raiz)",
            line: node.source?.start?.line,
            reason:
              name === "keyframes"
                ? "Keyframes devem ser registrados no tema do Tailwind (@theme ou tailwind.config)."
                : name === "font-face"
                  ? "Fontes devem ser carregadas no CSS global / next/font."
                  : `At-rule @${name} não é convertida.`,
          });
        }
      }
    });
  };

  walk(root, null, []);

  const rules: RuleResult[] = [];
  let classCount = 0;
  for (const g of groups.values()) {
    const entries = o.optimize ? optimizeEntries(g.entries) : g.entries;
    const classes = entries.map((e) => renderClass(e, o));
    if (!classes.length) continue;
    const { key, tag } = selectorKey(g.selector);
    classCount += classes.length;
    rules.push({ selector: g.selector, classes, key, tag, line: g.line });
  }

  return finish({ rules, classCount });
}

/** Texto das classes agrupado por seletor. */
export function formatClasses(rules: RuleResult[]): string {
  if (rules.length === 1) return `/* ${rules[0].selector} */\n${rules[0].classes.join(" ")}\n`;
  return rules.map((r) => `/* ${r.selector} */\n${r.classes.join(" ")}`).join("\n\n") + "\n";
}

/** Apenas as classes (para copiar). */
export function plainClasses(rules: RuleResult[]): string {
  if (rules.length === 1) return rules[0].classes.join(" ");
  return rules.map((r) => `${r.selector}: ${r.classes.join(" ")}`).join("\n");
}
