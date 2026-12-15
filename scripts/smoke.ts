import { convert, DEFAULT_OPTIONS, formatClasses } from "../src/lib/converter";
const css = `
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 12px 24px; font-size: 14px; font-weight: 600; color: #ffffff;
  background: linear-gradient(to right, #3b82f6, #8b5cf6);
  border: none; border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.3);
  cursor: pointer; transition: all 0.2s ease-in-out;
  &:hover { transform: translateY(-2px); }
  &:active { transform: scale(0.95); }
  &:focus-visible { outline: 2px solid #60a5fa; outline-offset: 2px; }
  @media (min-width: 768px) { padding: 16px 32px; }
}
.card:hover .title { color: #4f46e5; }
.input { border: 1px solid #d1d5db; width: 20px; height: 20px; margin: 0 auto; text-shadow: 0 1px 0 red;
 &::placeholder { color: #9ca3af } &:focus { box-shadow: 0 0 0 3px rgba(99,102,241,0.2) } }
.hero-title { -webkit-background-clip: text; background-clip: text; color: transparent; letter-spacing: -0.025em; padding: 13px; max-width: 420px; }
@keyframes x { from {opacity: 0} }
`;
for (const v of [4, 3] as const) for (const m of ["arbitrary","nearest"] as const) {
  const r = convert(css, { ...DEFAULT_OPTIONS, version: v, valueMode: m, prefix: v===3?"tw":"" });
  console.log(`--- v${v} ${m} (${r.classCount} classes, ${r.time.toFixed(1)}ms)`);
  console.log(formatClasses(r.rules));
  console.log(r.unsupported.map(u => `${u.line}: ${u.property} -> ${u.fallback ?? '-'} | ${u.reason}`).join("\n"));
}
