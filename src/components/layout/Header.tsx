"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, Moon, Star, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { GithubIcon, TailorMark } from "@/components/ui/icons";
import { SITE } from "@/lib/site";

const LINKS = [
  { href: "#converter", label: "Conversor" },
  { href: "#exemplos", label: "Exemplos" },
  { href: "#antes-depois", label: "Antes vs Depois" },
  { href: "#como-funciona", label: "Como funciona" },
];

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9, rotate: 15 }}
      onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}
      aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
      className="relative grid size-9 place-items-center overflow-hidden rounded-xl text-muted transition-colors hover:bg-fg/[0.06] hover:text-fg"
    >
      {/* Sem mode="wait": cliques rápidos trocam o ícone na hora, sem fila de animações. */}
      <AnimatePresence initial={false}>
        <motion.span
          key={theme}
          className="absolute inset-0 grid place-items-center"
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 28 }}
        >
          {dark ? <Moon className="size-4" /> : <Sun className="size-4 text-amber-500" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

function useStars() {
  const [stars, setStars] = useState<number | null>(null);
  useEffect(() => {
    const cached = sessionStorage.getItem("tailor:stars");
    if (cached) {
      setStars(Number(cached));
      return;
    }
    fetch(`https://api.github.com/repos/${SITE.repo}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { stargazers_count?: number } | null) => {
        if (typeof d?.stargazers_count === "number") {
          setStars(d.stargazers_count);
          sessionStorage.setItem("tailor:stars", String(d.stargazers_count));
        }
      })
      .catch(() => {});
  }, []);
  return stars;
}

/** Abaixo disso o número afasta mais do que convence: mostramos só o convite. */
const MIN_STARS_TO_SHOW = 20;

function StarButton() {
  const stars = useStars();
  const showCount = stars !== null && stars >= MIN_STARS_TO_SHOW;
  return (
    <motion.a
      href={SITE.github}
      target="_blank"
      rel="noreferrer"
      whileHover={{ y: -1.5 }}
      whileTap={{ scale: 0.95 }}
      className="group relative hidden h-9 items-center gap-2 overflow-hidden rounded-xl border border-line-strong bg-fg/[0.04] pr-1 pl-3 text-xs font-medium text-fg transition-colors hover:border-fg/40 sm:flex"
    >
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <GithubIcon className="size-4" />
      Dar estrela
      {showCount ? (
        <span className="flex items-center gap-1 rounded-lg bg-fg/[0.06] px-2 py-1 text-muted">
          <Star className="size-3 transition-[scale,fill,color] duration-300 group-hover:scale-125 group-hover:fill-amber-400 group-hover:text-amber-400" />
          <span className="tabular-nums">{stars}</span>
        </span>
      ) : (
        <Star className="mr-2 size-3.5 text-muted transition-[scale,fill,color] duration-300 group-hover:scale-125 group-hover:fill-amber-400 group-hover:text-amber-400" />
      )}
    </motion.a>
  );
}

export function Header() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 24));

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] sm:pt-[calc(1rem+env(safe-area-inset-top,0px))]"
    >
      <motion.nav
        animate={{ maxWidth: scrolled ? 920 : 1120 }}
        transition={{ type: "spring", stiffness: 200, damping: 30 }}
        className={`relative flex w-full items-center gap-2 rounded-2xl px-2.5 py-2 transition-[background-color,box-shadow,border-color] duration-500 ${
          scrolled ? "glass-strong highlight" : "border border-transparent"
        }`}
      >
        <a href="#converter" className="group flex items-center gap-2.5 rounded-xl px-1.5 py-1">
          <motion.span whileHover={{ rotate: -12, scale: 1.08 }} transition={{ type: "spring", stiffness: 400, damping: 12 }} className="drop-shadow-[0_0_14px_rgba(255,255,255,0.19)]">
            <TailorMark className="size-8" />
          </motion.span>
          <span className="text-[15px] font-semibold tracking-tight text-fg">Tailor</span>
        </a>

        <ul className="mx-auto hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onMouseEnter={() => setHovered(l.href)}
                className="relative block rounded-lg px-3.5 py-2 text-sm text-muted transition-colors hover:text-fg"
              >
                {hovered === l.href && (
                  <motion.span layoutId="nav-hover" transition={{ type: "spring", stiffness: 500, damping: 35 }} className="absolute inset-0 rounded-lg bg-fg/[0.06]" />
                )}
                <span className="relative">{l.label}</span>
              </a>
            </li>
          ))}
          <li>
            <a href={SITE.github} target="_blank" rel="noreferrer" onMouseEnter={() => setHovered("gh")} className="relative block rounded-lg px-3.5 py-2 text-sm text-muted transition-colors hover:text-fg">
              {hovered === "gh" && <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-lg bg-fg/[0.06]" />}
              <span className="relative">GitHub</span>
            </a>
          </li>
        </ul>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <ThemeToggle />
          <StarButton />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setOpen((o) => !o)}
            aria-label="Abrir menu"
            aria-expanded={open}
            className="grid size-9 place-items-center rounded-xl text-muted hover:bg-fg/[0.06] hover:text-fg md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </motion.button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              className="glass-strong highlight absolute inset-x-0 top-full mt-2 rounded-2xl p-2 md:hidden"
            >
              {[...LINKS, { href: SITE.github, label: "GitHub" }].map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="block rounded-xl px-4 py-3 text-sm text-muted hover:bg-fg/[0.06] hover:text-fg"
                >
                  {l.label}
                </motion.a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </motion.header>
  );
}
