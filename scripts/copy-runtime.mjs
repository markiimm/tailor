// Copia dependências de runtime para /public, servidas pelo próprio domínio (sem CDN, disponíveis offline):
//  - Monaco Editor (build AMD)        → public/monaco/vs
//  - Tailwind CSS no navegador (v4)   → public/vendor/tailwindcss-browser.js  (usado no Antes vs Depois)
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";

const monacoSrc = "node_modules/monaco-editor/min/vs";
const monacoDest = "public/monaco/vs";
if (!existsSync(monacoSrc)) throw new Error("monaco-editor não instalado");
rmSync(monacoDest, { recursive: true, force: true });
cpSync(monacoSrc, monacoDest, { recursive: true });

const twSrc = "node_modules/@tailwindcss/browser/dist/index.global.js";
if (!existsSync(twSrc)) throw new Error("@tailwindcss/browser não instalado");
mkdirSync("public/vendor", { recursive: true });
cpSync(twSrc, "public/vendor/tailwindcss-browser.js");

console.log("Runtime copiado: public/monaco/vs, public/vendor/tailwindcss-browser.js");
