# Design do Tailor

## Direção
Escuro por padrão, neutro (preto, grafite e branco), com vidro (`glass`) e brilhos sutis.
A cor forte vem só do código no editor e dos estados (verde = ok, âmbar = pendência, rosa = erro).

## Tokens (`src/app/globals.css`)
| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `bg` | `#070707` | `#f7f7f8` | fundo da página |
| `elevated` | `#0c0c0e` | `#ffffff` | superfícies elevadas |
| `fg` | `#ededef` | `#0a0a0b` | texto principal |
| `muted` | `#a1a1aa` | `#52525b` | texto secundário |
| `subtle` | `#5c5c66` | `#a1a1aa` | rótulos, dicas |
| `line` / `line-strong` | branco 7% / 13% | preto 8% / 14% | bordas |
| `accent` | `#fafafa` | `#0a0a0a` | botão primário, número das etapas |

Nada de cor fora desses tokens, exceto os estados (emerald, amber, rose) e os três pontinhos das janelas.

## Fontes
- Geist (texto) e Geist Mono (código, atalhos, rótulos técnicos).

## Layout
- Container `max-w-7xl`, `px-4 sm:px-6`.
- Seções com `py-16 sm:py-20`.
- Cantos: `rounded-3xl` nos painéis, `rounded-2xl` em cards, `rounded-xl` em botões.

## Movimento
- Entrada em cascata no hero, seções aparecendo ao rolar, números com animação.
- Respeitar `prefers-reduced-motion` (via `MotionProvider`).

## Decisões
- Alvos de toque com no mínimo 36–40px no celular.
- O número de estrelas do GitHub só aparece a partir de 20.
- O contador do rodapé mostra só dados reais deste navegador.

## Proibições
- Números inventados ou "prova social" falsa.
- Texto em inglês na interface ("Star on GitHub" etc.).
- Conteúdo que vaze para o lado no celular (testar em 375px).
