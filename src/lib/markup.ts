import type { RuleResult } from "./converter/types";

const VOID = new Set(["input", "img", "br", "hr", "meta", "link", "source", "area", "col", "embed", "track", "wbr"]);

interface MarkupNode {
  key: string;
  tag: string;
  children: MarkupNode[];
}

const humanize = (key: string) => {
  const s = key.replace(/[-_]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const classOf = (compound: string) => /\.([\w-]+)/.exec(compound)?.[1];

/** Gera um HTML de demonstração a partir dos seletores (quando não há HTML do exemplo). */
export function buildMarkup(rules: RuleResult[]): string {
  const nodes = new Map<string, MarkupNode>();
  const roots: MarkupNode[] = [];
  for (const r of rules) {
    if (r.selector.includes(",")) continue;
    const compounds = r.selector.split(/\s*[>+~]\s*|\s+/).filter(Boolean);
    const key = r.key;
    if (!key || nodes.has(key)) continue;
    let parent: MarkupNode | undefined;
    for (let i = compounds.length - 2; i >= 0; i--) {
      const k = classOf(compounds[i]);
      if (!k) continue;
      parent = nodes.get(k);
      if (!parent) {
        parent = { key: k, tag: "div", children: [] };
        nodes.set(k, parent);
        roots.push(parent);
      }
      break;
    }
    const node: MarkupNode = { key, tag: r.tag, children: [] };
    nodes.set(key, node);
    (parent ? parent.children : roots).push(node);
  }

  const render = (n: MarkupNode, depth: number): string => {
    const pad = "  ".repeat(depth);
    if (VOID.has(n.tag)) {
      const extra = n.tag === "input" ? ` placeholder="${humanize(n.key)}"` : "";
      return `${pad}<${n.tag} class="${n.key}"${extra} />`;
    }
    if (!n.children.length) return `${pad}<${n.tag} class="${n.key}">${humanize(n.key)}</${n.tag}>`;
    return `${pad}<${n.tag} class="${n.key}">\n${n.children.map((c) => render(c, depth + 1)).join("\n")}\n${pad}</${n.tag}>`;
  };
  return roots.map((r) => render(r, 0)).join("\n");
}

/**
 * Substitui as classes originais pelas classes Tailwind geradas, usando os
 * próprios seletores CSS para encontrar os elementos.
 */
export function applyTailwind(html: string, rules: RuleResult[]): { html: string; rootClass: string } {
  if (typeof DOMParser === "undefined") return { html, rootClass: "" };
  const doc = new DOMParser().parseFromString(`<!doctype html><html><body><div id="__tailor_root">${html}</div></body></html>`, "text/html");
  const root = doc.getElementById("__tailor_root")!;
  const map = new Map<Element, string[]>();
  for (const r of rules) {
    let els: Element[] = [];
    try {
      els = Array.from(doc.querySelectorAll(r.selector));
    } catch {
      continue;
    }
    for (const el of els) {
      const target = el === doc.documentElement || el === doc.body ? root : el;
      if (target !== root && !root.contains(target)) continue;
      map.set(target, [...(map.get(target) ?? []), ...r.classes]);
    }
  }
  root.querySelectorAll("*").forEach((el) => {
    const cls = map.get(el);
    if (cls?.length) el.setAttribute("class", [...new Set(cls)].join(" "));
    else el.removeAttribute("class");
  });
  return { html: root.innerHTML, rootClass: [...new Set(map.get(root) ?? [])].join(" ") };
}

const ATTR_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  colspan: "colSpan",
  rowspan: "rowSpan",
  srcset: "srcSet",
  crossorigin: "crossOrigin",
  enterkeyhint: "enterKeyHint",
  inputmode: "inputMode",
  value: "defaultValue",
  checked: "defaultChecked",
};

const escapeText = (s: string) => s.replace(/[{}<>]/g, (c) => `{"${c}"}`);

function nodeToJsx(node: Node, depth: number): string[] {
  const pad = "  ".repeat(depth);
  if (node.nodeType === 3) {
    const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
    return text ? [`${pad}${escapeText(text)}`] : [];
  }
  if (node.nodeType !== 1) return [];
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  const attrs = Array.from(el.attributes)
    .filter((a) => a.name !== "style")
    .map((a) => {
      const name = ATTR_MAP[a.name] ?? a.name;
      return a.value === "" && !["className", "alt", "defaultValue"].includes(name) ? name : `${name}="${a.value.replace(/"/g, "&quot;")}"`;
    });
  const open = `${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
  const children = Array.from(el.childNodes).flatMap((c) => nodeToJsx(c, depth + 1));
  if (VOID.has(tag) || !children.length) return [`${pad}<${open} />`];
  if (children.length === 1 && el.children.length === 0 && children[0].trim().length + open.length < 90) {
    return [`${pad}<${open}>${children[0].trim()}</${tag}>`];
  }
  return [`${pad}<${open}>`, ...children, `${pad}</${tag}>`];
}

export function componentName(rules: RuleResult[]): string {
  const key = rules.find((r) => r.key)?.key ?? "converted";
  const name = key
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("");
  return /^[A-Z]/.test(name) ? name : `Component${name}`;
}

/** Converte HTML (com classes Tailwind) em um componente React com JSX. */
export function toReactComponent(html: string, rootClass: string, name: string): string {
  if (typeof DOMParser === "undefined") return "";
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const roots = Array.from(doc.body.childNodes).filter((n) => n.nodeType === 1 || (n.textContent ?? "").trim());
  let lines: string[];
  if (rootClass) {
    lines = [`    <div className="${rootClass}">`, ...roots.flatMap((n) => nodeToJsx(n, 3)), "    </div>"];
  } else if (roots.length === 1) {
    lines = nodeToJsx(roots[0], 2);
  } else {
    lines = ["    <>", ...roots.flatMap((n) => nodeToJsx(n, 3)), "    </>"];
  }
  return `export default function ${name}() {\n  return (\n${lines.join("\n")}\n  );\n}\n`;
}

export function formatHtml(html: string): string {
  return html
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .filter((l, i, a) => l || (a[i - 1] ?? "") !== "")
    .join("\n")
    .trim();
}
