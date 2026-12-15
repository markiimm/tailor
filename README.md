# Tailor ✂️

**CSS em Tailwind, sob medida.** Uma ferramenta para converter CSS em classes Tailwind otimizadas em tempo real. Tudo roda no navegador.

## Recursos

- ⚡ **Conversão em tempo real** enquanto você digita (Monaco Editor) — ou modo manual, convertendo só ao clicar
- 🧵 **CSS aninhado** (`&:hover`, `@media` dentro de regras), `group-hover` / `peer-*` automáticos
- 🎯 **186 propriedades CSS** mapeadas: layout, flex/grid, espaçamento, tipografia, cores, gradientes, bordas, sombras/ring, filtros, transições, transformações
- 🎨 Cores → paleta Tailwind mais próxima (CIELAB) ou hex arbitrário
- 📐 Valores fora da escala → arbitrários (`p-[13px]`) ou arredondados
- 🔧 Tailwind **v3 ou v4**, prefixo, `!important`, otimização (mescla `pt+pb → py`, `w+h → size`, remove redundâncias, ordena)
- ⚠️ Avisos de propriedades não suportadas, com a linha marcada no editor
- 🪞 **Antes vs Depois**: lado a lado, slider ou diferença; viewports mobile/tablet/desktop; inspetor sincronizado e **nota de fidelidade visual** (compara os estilos computados)
- 🕘 Histórico (últimas 10 no localStorage), 🔗 links compartilháveis (o CSS fica comprimido na URL)
- 📦 Exportação: copiar classes, componente React (`.tsx`), `.txt`
- ⌨️ Atalhos: `Ctrl+Enter` converte, `Ctrl+Shift+C` copia
- 📱 Responsivo e instalável como **PWA** (funciona offline)

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Monaco Editor · PostCSS · Lucide

Monaco e o Tailwind do preview são servidos pelo próprio domínio (copiados para `public/` no `predev`/`prebuild`), sem dependência de CDN.

## Rodando localmente

```bash
npm install
npm run dev
```

Teste rápido do conversor: `npx tsx scripts/smoke.ts`

## Estrutura

```
src/
  lib/converter/   # motor de conversão (parser, mapeadores, cores, otimização)
  lib/             # exemplos, markup/JSX, storage/compartilhamento
  components/
    converter/     # workspace, editores, barra de ações, exportação
    sections/      # exemplos, antes/depois, histórico, tabela, como funciona
    layout/        # header e footer
    background/    # grid 3D, partículas, spotlight do cursor
    ui/            # botões, switches, tilt card, números animados
```

---

🌐 **Demo:** https://tailor-dun-two.vercel.app

Feito por **Marcos Vinicius**
