"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ChevronDown, CircleAlert, Gauge, Layers, Sparkles } from "lucide-react";
import { useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { useConverter } from "./ConverterProvider";

function Stat({ icon, label, children, tone = "default" }: { icon: React.ReactNode; label: string; children: React.ReactNode; tone?: "default" | "warn" | "ok" }) {
  const toneCls = tone === "warn" ? "text-amber-400" : tone === "ok" ? "text-emerald-400" : "text-fg";
  return (
    <div className="flex items-center gap-2.5 px-4 py-3">
      <span className="grid size-8 place-items-center rounded-xl bg-fg/[0.05] text-muted ring-1 ring-line ring-inset">{icon}</span>
      <div className="leading-tight">
        <div className={`text-base font-semibold ${toneCls}`}>{children}</div>
        <div className="text-[11px] text-subtle">{label}</div>
      </div>
    </div>
  );
}

export function StatusPanel() {
  const { result, display, revealLine } = useConverter();
  const [open, setOpen] = useState(false);
  const issues = result.unsupported;
  const pct = display.declarationCount ? Math.round((display.convertedCount / display.declarationCount) * 100) : 100;

  return (
    <div className="glass highlight overflow-hidden rounded-2xl">
      <div className="grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x">
        <Stat icon={<Sparkles className="size-4 text-violet-400" />} label="classes geradas">
          <AnimatedNumber value={display.classCount} duration={0.5} />
        </Stat>
        <Stat icon={<Layers className="size-4 text-blue-400" />} label="seletores">
          <AnimatedNumber value={display.rules.length} duration={0.5} />
        </Stat>
        <Stat icon={<Gauge className="size-4 text-cyan-400" />} label={`${display.convertedCount}/${display.declarationCount} declarações`} tone={pct === 100 ? "ok" : "default"}>
          {pct}%
        </Stat>
        <button
          type="button"
          onClick={() => issues.length && setOpen((o) => !o)}
          className={`group flex items-center text-left transition-colors ${issues.length ? "cursor-pointer hover:bg-amber-500/[0.05]" : "cursor-default"}`}
          aria-expanded={open}
        >
          <Stat
            icon={issues.length ? <AlertTriangle className="size-4 text-amber-400" /> : <CheckCircle2 className="size-4 text-emerald-400" />}
            label={issues.length ? "não convertidas" : "tudo convertido"}
            tone={issues.length ? "warn" : "ok"}
          >
            <AnimatedNumber value={issues.length} duration={0.4} />
          </Stat>
          {issues.length > 0 && (
            <motion.span animate={{ rotate: open ? 180 : 0 }} className="mr-4 ml-auto text-muted">
              <ChevronDown className="size-4" />
            </motion.span>
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {result.error && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-rose-500/20 bg-rose-500/[0.06]"
          >
            <button
              onClick={() => result.error?.line && revealLine(result.error.line, result.error.column)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-rose-300 dark:text-rose-300"
            >
              <CircleAlert className="size-4 shrink-0" />
              <span>
                <strong className="font-semibold">Erro de sintaxe{result.error.line ? ` na linha ${result.error.line}` : ""}:</strong> {result.error.message}
                <span className="ml-2 text-rose-300/60">Mostrando o último resultado válido.</span>
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {open && issues.length > 0 && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="max-h-72 overflow-y-auto border-t border-line"
          >
            {issues.map((u, i) => (
              <motion.li
                key={`${u.line}-${u.property}-${i}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <button
                  onClick={() => u.line && revealLine(u.line, u.column)}
                  className="group flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-left transition-colors hover:bg-fg/[0.03]"
                >
                  <span className="w-12 shrink-0 font-mono text-[11px] text-subtle">L{u.line ?? "?"}</span>
                  <code className="rounded-md bg-amber-500/10 px-1.5 py-0.5 font-mono text-xs text-amber-500 dark:text-amber-300">
                    {u.property}
                    {u.value ? `: ${u.value}` : ""}
                  </code>
                  <span className="text-xs text-muted">{u.reason}</span>
                  {u.fallback && (
                    <span className="ml-auto font-mono text-[11px] text-subtle">
                      fallback → <span className="text-orange-400">{u.fallback}</span>
                    </span>
                  )}
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
