/**
 * Comparação de fidelidade visual entre o CSS original e o Tailwind gerado.
 * Cada iframe da pré-visualização envia um "snapshot" dos estilos computados de
 * todos os elementos (mesma estrutura de DOM nos dois lados); aqui comparamos.
 */

export type RGBA = [number, number, number, number];

export interface SnapItem {
  tag: string;
  cls: string;
  w: number;
  h: number;
  s: Record<string, string>;
  c: { color: RGBA; bg: RGBA; bc: RGBA };
}

export interface Mismatch {
  index: number;
  tag: string;
  cls: string;
  prop: string;
  original: string;
  tailwind: string;
}

export interface FidelityReport {
  score: number;
  checks: number;
  passed: number;
  mismatches: Mismatch[];
  elementCountMismatch: boolean;
}

export const SNAP_PROPS = [
  "display",
  "width",
  "height",
  "color",
  "background-color",
  "background-image",
  "font-size",
  "font-weight",
  "line-height",
  "letter-spacing",
  "text-align",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "gap",
  "border-top-width",
  "border-top-color",
  "border-top-left-radius",
  "box-shadow",
  "opacity",
];

const px = (v: string | undefined) => {
  if (!v || v === "normal" || v === "none") return 0;
  const n = parseFloat(v);
  return Number.isNaN(n) ? null : n;
};

const near = (a: number, b: number, abs = 1, rel = 0.02) => Math.abs(a - b) <= Math.max(abs, Math.abs(a) * rel);

const colorNear = (a: RGBA, b: RGBA) => {
  if (a[3] < 0.02 && b[3] < 0.02) return true;
  if (Math.abs(a[3] - b[3]) > 0.08) return false;
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= 16;
};

const fmtColor = (c: RGBA) =>
  c[3] < 0.02 ? "transparent" : `#${c.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")}${c[3] < 1 ? ` / ${Math.round(c[3] * 100)}%` : ""}`;

const NUMERIC = ["font-size", "font-weight", "letter-spacing", "padding-top", "padding-right", "padding-bottom", "padding-left", "gap", "border-top-width", "border-top-left-radius", "opacity"];
const EXACT = ["display", "text-align"];

export function compareSnapshots(original: SnapItem[], tailwind: SnapItem[]): FidelityReport {
  const mismatches: Mismatch[] = [];
  let checks = 0;
  let passed = 0;
  const n = Math.min(original.length, tailwind.length);

  const check = (ok: boolean, i: number, prop: string, a: string, b: string) => {
    checks++;
    if (ok) passed++;
    else mismatches.push({ index: i, tag: original[i].tag, cls: original[i].cls, prop, original: a, tailwind: b });
  };

  for (let i = 0; i < n; i++) {
    const a = original[i];
    const b = tailwind[i];
    check(near(a.w, b.w, 1.5) && near(a.h, b.h, 1.5), i, "tamanho", `${Math.round(a.w)}×${Math.round(a.h)}`, `${Math.round(b.w)}×${Math.round(b.h)}`);
    check(colorNear(a.c.color, b.c.color), i, "color", fmtColor(a.c.color), fmtColor(b.c.color));
    check(colorNear(a.c.bg, b.c.bg), i, "background-color", fmtColor(a.c.bg), fmtColor(b.c.bg));
    if ((px(a.s["border-top-width"]) ?? 0) > 0) check(colorNear(a.c.bc, b.c.bc), i, "border-color", fmtColor(a.c.bc), fmtColor(b.c.bc));
    // Raios acima de metade do lado são desenhados iguais (9999px ≡ calc(infinity * 1px))
    const cap = (p: string, v: number | null, it: SnapItem) => (v !== null && p.includes("radius") ? Math.min(v, Math.min(it.w, it.h) / 2) : v);
    for (const p of NUMERIC) {
      const va = cap(p, px(a.s[p]), a);
      const vb = cap(p, px(b.s[p]), b);
      if (va === null || vb === null) continue;
      check(near(va, vb, p === "opacity" ? 0.02 : 0.6), i, p, a.s[p], b.s[p]);
    }
    for (const p of EXACT) check(a.s[p] === b.s[p], i, p, a.s[p], b.s[p]);
    const la = a.s["line-height"];
    const lb = b.s["line-height"];
    if (la !== "normal" && lb !== "normal") check(near(px(la) ?? 0, px(lb) ?? 0, 1), i, "line-height", la, lb);
    check((a.s["box-shadow"] === "none") === (b.s["box-shadow"] === "none"), i, "box-shadow", a.s["box-shadow"] === "none" ? "none" : "sombra", b.s["box-shadow"] === "none" ? "none" : "sombra");
    check((a.s["background-image"] === "none") === (b.s["background-image"] === "none"), i, "background-image", a.s["background-image"] === "none" ? "none" : "gradiente/imagem", b.s["background-image"] === "none" ? "none" : "gradiente/imagem");
  }

  return {
    score: checks ? Math.round((passed / checks) * 1000) / 10 : 100,
    checks,
    passed,
    mismatches,
    elementCountMismatch: original.length !== tailwind.length,
  };
}

/** Script injetado nos iframes: envia snapshots, hover e recebe destaque. */
export function frameScript(side: "original" | "tailwind", nonce: string) {
  return `<script>(function(){
var SIDE=${JSON.stringify(side)},NONCE=${JSON.stringify(nonce)},PROPS=${JSON.stringify(SNAP_PROPS)};
var cv=document.createElement('canvas');cv.width=cv.height=1;var cx=cv.getContext('2d',{willReadFrequently:true});
function rgba(v){if(!v||v==='transparent'||v==='rgba(0, 0, 0, 0)')return[0,0,0,0];cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=v;cx.fillRect(0,0,1,1);var d=cx.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],Math.round(d[3]/2.55)/100];}
function els(){var r=document.getElementById('__root');return r?Array.prototype.slice.call(r.querySelectorAll('*')):[];}
function snap(){return els().map(function(el){var cs=getComputedStyle(el),r=el.getBoundingClientRect(),s={};PROPS.forEach(function(p){s[p]=cs.getPropertyValue(p)});return{tag:el.tagName.toLowerCase(),cls:el.getAttribute('class')||'',w:r.width,h:r.height,s:s,c:{color:rgba(cs.color),bg:rgba(cs.backgroundColor),bc:rgba(cs.borderTopColor)}}});}
function post(){try{parent.postMessage({__tailor:1,type:'snap',side:SIDE,nonce:NONCE,items:snap()},'*')}catch(e){}}
window.addEventListener('load',function(){setTimeout(post,350);setTimeout(post,1200);});
window.addEventListener('resize',function(){clearTimeout(window.__t);window.__t=setTimeout(post,250)});
var last=-2;document.addEventListener('mouseover',function(e){var i=els().indexOf(e.target);if(i===last)return;last=i;parent.postMessage({__tailor:1,type:'hover',side:SIDE,nonce:NONCE,index:i},'*')});
document.documentElement.addEventListener('mouseleave',function(){last=-2;parent.postMessage({__tailor:1,type:'hover',side:SIDE,nonce:NONCE,index:-1},'*')});
var syncing=false;window.addEventListener('scroll',function(){if(syncing){syncing=false;return}parent.postMessage({__tailor:1,type:'scroll',side:SIDE,nonce:NONCE,y:window.scrollY},'*')},{passive:true});
window.addEventListener('message',function(e){var d=e.data;if(!d||!d.__tailorScroll)return;if(Math.abs(window.scrollY-d.y)<1)return;syncing=true;window.scrollTo(0,d.y)});
var hl=null;window.addEventListener('message',function(e){var d=e.data;if(!d||!d.__tailorHL)return;if(hl){hl.style.outline=hl.__o||'';hl.style.outlineOffset=hl.__oo||'';hl=null}if(d.index<0)return;var el=els()[d.index];if(!el)return;el.__o=el.style.outline;el.__oo=el.style.outlineOffset;el.style.outline='2px dashed #a1a1aa';el.style.outlineOffset='3px';hl=el;});
})();</script>`;
}
