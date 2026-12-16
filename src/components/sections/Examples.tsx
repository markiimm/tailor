"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, LayoutTemplate } from "lucide-react";
import { useConverter } from "@/components/converter/ConverterProvider";
import { ExampleGlyph } from "@/components/converter/ExampleGlyph";
import { TiltCard } from "@/components/ui/TiltCard";
import { EXAMPLES } from "@/lib/examples";
import { SectionHeading } from "./SectionHeading";

export function Examples() {
  const { loadCss, exampleId } = useConverter();

  return (
    <section id="exemplos" className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Exemplos"
        icon={<LayoutTemplate className="size-3.5" />}
        title="Comece com um componente real."
        description="Clique em um card para carregar o CSS no editor. Cada exemplo explora um recurso: nesting, group-hover, media queries, gradientes, ring…"
      />
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
        className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {EXAMPLES.map((ex) => {
          const active = ex.id === exampleId;
          const featured = ex.layout === "page";
          const preview = ex.css.split("\n").filter((l) => l.trim() && !l.startsWith("/*")).slice(0, 6);
          return (
            <motion.div
              key={ex.id}
              className={featured ? "sm:col-span-2 lg:col-span-4" : undefined}
              variants={{
                hidden: { opacity: 0, y: 40, rotateX: -15 },
                show: { opacity: 1, y: 0, rotateX: 0, transition: { type: "spring", stiffness: 90, damping: 16 } },
              }}
            >
              <TiltCard max={featured ? 3 : 9} lift={30} className="rounded-3xl">
                <button
                  type="button"
                  onClick={() => loadCss(ex.css, { exampleId: ex.id, toast: `Exemplo "${ex.name}" carregado`, scroll: true })}
                  className={`spotlight glass highlight group relative flex h-full w-full flex-col overflow-hidden rounded-3xl p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-fg/40 ${
                    active ? "border-fg/40" : ""
                  }`}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-50"
                    style={{ background: "var(--tile)" }}
                  />
                  <div className="flex items-start justify-between" style={{ transform: "translateZ(40px)" }}>
                    <span
                      className="grid size-11 place-items-center rounded-2xl text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
                      style={{ background: "var(--tile)", boxShadow: "0 10px 30px -12px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)" }}
                    >
                      <ExampleGlyph icon={ex.icon} className="size-5" />
                    </span>
                    {active ? (
                      <span className="rounded-full bg-fg/9 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-fg/75 uppercase">No editor</span>
                    ) : (
                      <ArrowUpRight className="size-4 text-subtle transition-[translate,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
                    )}
                  </div>
                  <div className="mt-5" style={{ transform: "translateZ(28px)" }}>
                    <h3 className="flex items-center gap-2 font-semibold text-fg">
                      {ex.name}
                      {featured && <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold tracking-wide text-accent-fg uppercase">Página inteira</span>}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{ex.description}</p>
                  </div>
                  <pre
                    className="mt-5 overflow-hidden rounded-xl border border-line bg-black/[0.03] p-3 font-mono text-[10.5px] leading-relaxed text-subtle [mask-image:linear-gradient(to_bottom,black_40%,transparent)] dark:bg-black/30"
                    style={{ transform: "translateZ(16px)" }}
                  >
                    {preview.join("\n")}
                  </pre>
                </button>
              </TiltCard>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
