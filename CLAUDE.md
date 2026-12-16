# Tailor

Conversor de CSS para classes Tailwind (v3 e v4) que roda 100% no navegador.
Produção: https://tailor-dun-two.vercel.app · Repo: github.com/markiimm/tailor

## Stack
- Next.js 15 (App Router) + TypeScript estrito + Tailwind CSS v4
- Framer Motion, Monaco Editor, PostCSS (parser do CSS), Lucide
- Deploy na Vercel a cada push na `main`

## Comandos
- `npm run dev`: servidor local (o `predev` copia Monaco e o Tailwind do preview para `public/`)
- `npm run build`: build de produção
- `npm run lint`: ESLint
- `npx tsc --noEmit`: checagem de tipos
- `npx tsx scripts/smoke.ts`: teste rápido do conversor (v3/v4, arbitrário/arredondado)

## Estrutura
- `src/lib/converter/`: motor de conversão (parse, `properties.ts` com um mapeador por propriedade, `colors.ts`, `optimize.ts`, `selectors.ts`)
- `src/lib/`: exemplos (`examples.ts`), markup/JSX, histórico e compartilhamento (`storage.ts`), fidelidade visual, `site.ts` (nome, URLs, autor)
- `src/components/converter/`: editor, painéis, barra de ações, status
- `src/components/sections/`: seções da landing (Exemplos, Antes vs Depois, Histórico, O que é convertido, Como funciona)
- `src/components/layout/`: Header e Footer

## Regras
- Textos do site em português do Brasil.
- Nada do CSS do usuário sai do navegador. Não inventar números (contadores, usuários): só dados reais.
- Itens de grade com conteúdo largo (Monaco, `<pre>`) precisam de `min-w-0`, senão a página vaza no celular.
- Tokens de cor ficam no `globals.css` (`@theme inline`); veja `DESIGN.md`.
