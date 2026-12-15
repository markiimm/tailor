// Copia o build AMD do Monaco para public/monaco/vs (servido pelo próprio domínio, sem CDN)
import { cpSync, existsSync, rmSync } from "node:fs";
const src = "node_modules/monaco-editor/min/vs";
const dest = "public/monaco/vs";
if (!existsSync(src)) throw new Error("monaco-editor não instalado");
rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
console.log("Monaco copiado para", dest);
