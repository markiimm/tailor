"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, History, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useConverter } from "@/components/converter/ConverterProvider";
import { Button } from "@/components/ui/Button";
import { HISTORY_LIMIT } from "@/lib/storage";
import { SectionHeading } from "./SectionHeading";

const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

function timeAgo(ts: number, now: number) {
  const s = Math.round((ts - now) / 1000);
  if (Math.abs(s) < 45) return "agora mesmo";
  const m = Math.round(s / 60);
  if (Math.abs(m) < 60) return rtf.format(m, "minute");
  const h = Math.round(m / 60);
  if (Math.abs(h) < 24) return rtf.format(h, "hour");
  return rtf.format(Math.round(h / 24), "day");
}

export function HistorySection() {
  const { history, restoreHistory, removeHistory, clearHistory } = useConverter();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="historico" className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow="Histórico"
        icon={<History className="size-3.5" />}
        title="Suas últimas conversões."
        description={`As ${HISTORY_LIMIT} conversões mais recentes ficam salvas neste navegador. Nada sai da sua máquina.`}
      >
        {history.length > 0 && (
          <Button variant="danger" size="sm" onClick={clearHistory}>
            <Trash2 className="size-3.5" />
            Limpar histórico
          </Button>
        )}
      </SectionHeading>

      <div className="mt-12">
        <AnimatePresence mode="popLayout">
          {history.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="glass flex flex-col items-center justify-center gap-4 rounded-3xl border-dashed px-6 py-16 text-center"
            >
              <motion.div
                animate={{ rotate: [0, -8, 8, 0], y: [0, -4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="grid size-14 place-items-center rounded-2xl bg-linear-to-br from-blue-500/20 to-violet-500/20 ring-1 ring-violet-500/20"
              >
                <Clock className="size-6 text-violet-400" />
              </motion.div>
              <div>
                <p className="font-medium text-fg">Nenhuma conversão ainda</p>
                <p className="mt-1 text-sm text-muted">Digite no editor ou pressione Ctrl+Enter — salvamos automaticamente.</p>
              </div>
            </motion.div>
          ) : (
            <motion.ul key="list" layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {history.map((h, i) => (
                  <motion.li
                    key={h.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: i * 0.03 } }}
                    exit={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
                    transition={{ type: "spring", stiffness: 300, damping: 28 }}
                    className="spotlight glass highlight group flex flex-col rounded-2xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-sm font-medium text-fg">{h.title}</p>
                        <p className="mt-0.5 text-xs text-subtle">{timeAgo(h.createdAt, now)}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-violet-500/10 px-2 py-0.5 text-[11px] font-semibold text-violet-400">{h.classCount} classes</span>
                    </div>
                    <pre className="mt-3 h-20 overflow-hidden rounded-xl border border-line bg-black/[0.03] p-2.5 font-mono text-[10.5px] leading-relaxed text-subtle [mask-image:linear-gradient(to_bottom,black_45%,transparent)] dark:bg-black/30">
                      {h.css.trim().split("\n").slice(0, 6).join("\n")}
                    </pre>
                    <div className="mt-3 flex items-center gap-2">
                      <Button size="sm" onClick={() => restoreHistory(h)} className="flex-1">
                        <RotateCcw className="size-3.5 transition-transform duration-500 group-hover:-rotate-[360deg]" />
                        Recarregar
                      </Button>
                      <Button size="icon" variant="danger" onClick={() => removeHistory(h.id)} aria-label="Remover do histórico" className="size-8!">
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
