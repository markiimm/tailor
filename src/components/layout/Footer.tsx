"use client";

import { motion } from "framer-motion";
import { Bug, Heart, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useConverter } from "@/components/converter/ConverterProvider";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { GithubIcon, TailorMark } from "@/components/ui/icons";
import { getLocalConversions } from "@/lib/storage";
import { SITE } from "@/lib/site";
import { SUPPORTED_PROPERTY_COUNT } from "@/lib/converter";

/**
 * Contador honesto: classes convertidas neste navegador (fica no localStorage).
 * Nada é enviado a servidor, então não existe um total "do mundo todo" para mostrar.
 */
function useLocalCounter() {
  const { sessionConversions } = useConverter();
  const [base, setBase] = useState(0);
  // Lido uma vez ao montar; as conversões da sessão somam por cima (o storage já as inclui).
  const initialSession = useRef(sessionConversions);
  useEffect(() => setBase(getLocalConversions() - initialSession.current), []);
  return base + sessionConversions;
}

const LINKS = [
  { label: "Conversor", href: "#converter" },
  { label: "Exemplos", href: "#exemplos" },
  { label: "Antes vs Depois", href: "#antes-depois" },
  { label: "Histórico", href: "#historico" },
  { label: "O que é convertido", href: "#o-que-converte" },
  { label: "Como funciona", href: "#como-funciona" },
];

export function Footer() {
  const total = useLocalCounter();
  const hasLocal = total > 0;

  return (
    <footer className="relative mt-16 overflow-hidden border-t border-line">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-px h-px bg-linear-to-r from-transparent via-zinc-400/60 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <TailorMark className="size-8" />
              <span className="text-lg font-semibold tracking-tight">Tailor</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{SITE.description}</p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="spotlight glass highlight mt-6 inline-flex items-center gap-4 rounded-2xl px-5 py-4"
            >
              <span className="relative grid size-10 place-items-center rounded-xl bg-linear-to-br from-zinc-600 to-zinc-900 text-white shadow-lg shadow-black/30 ring-1 ring-white/10">
                <Sparkles className="size-4" />
                <span className="absolute -top-0.5 -right-0.5 size-2.5 animate-pulse rounded-full bg-emerald-400 ring-2 ring-bg" />
              </span>
              <div>
                <div className="text-2xl font-semibold tracking-tight text-fg">
                  <AnimatedNumber value={hasLocal ? total : SUPPORTED_PROPERTY_COUNT} duration={1.2} />
                </div>
                <div className="text-xs text-subtle">{hasLocal ? "classes que você já converteu aqui" : "propriedades CSS suportadas"}</div>
              </div>
            </motion.div>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-subtle uppercase">Produto</p>
            <ul className="mt-4 space-y-2.5">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="group inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg">
                    <span className="h-px w-0 bg-fg/70 transition-all duration-300 group-hover:w-3" />
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-subtle uppercase">Código aberto</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a href={SITE.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
                  <GithubIcon className="size-4" /> Repositório
                </a>
              </li>
              <li>
                <a href={`${SITE.github}/issues/new`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
                  <Bug className="size-4" /> Reportar um bug
                </a>
              </li>
              <li>
                <a href={SITE.authorGithub} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
                  <GithubIcon className="size-4" /> @{SITE.authorGithub.split("/").pop()}
                </a>
              </li>
            </ul>
            <div className="mt-6 flex gap-2">
              {[{ href: SITE.authorGithub, label: "GitHub", icon: <GithubIcon className="size-4" /> }].map((s) => (
                <motion.a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  whileHover={{ y: -3, rotate: -6 }}
                  whileTap={{ scale: 0.9 }}
                  className="glass grid size-10 place-items-center rounded-xl text-muted transition-colors hover:text-fg"
                >
                  {s.icon}
                </motion.a>
              ))}
            </div>
          </div>
        </div>

        <div aria-hidden className="pointer-events-none mt-16 select-none">
          <motion.p
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="bg-linear-to-b from-fg/15 to-transparent bg-clip-text text-center text-[22vw] leading-[0.8] font-bold tracking-[-0.06em] text-transparent md:text-[15rem]"
          >
            Tailor
          </motion.p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-subtle sm:flex-row">
          <p className="flex items-center gap-1.5">
            Feito com
            <motion.span animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}>
              <Heart className="size-3.5 fill-rose-500 text-rose-500" />
            </motion.span>
            por <a href={SITE.authorGithub} target="_blank" rel="noreferrer" className="font-medium text-muted hover:text-fg">{SITE.author}</a>
          </p>
          <p>© {new Date().getFullYear()} Tailor · Não afiliado à Tailwind Labs.</p>
        </div>
      </div>
    </footer>
  );
}
