"use client";

import { motion } from "framer-motion";
import { Combine, Cpu, Ruler, ScanSearch, Workflow } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    icon: ScanSearch,
    title: "1. Parse",
    text: "O CSS vira uma árvore (AST) com PostCSS. Seletores aninhados com & são resolvidos e at-rules como @media são identificadas.",
    code: ".btn { &:hover {…} }\n→ .btn:hover",
    color: "from-blue-500 to-blue-700",
  },
  {
    icon: Ruler,
    title: "2. Normalização",
    text: "Valores são medidos: px → rem → passo da escala (16px = 4). Cores viram RGB e são comparadas no espaço CIELAB.",
    code: "padding: 12px 24px\n→ 0.75rem · 1.5rem",
    color: "from-violet-500 to-violet-700",
  },
  {
    icon: Cpu,
    title: "3. Mapeamento",
    text: "Cada propriedade tem um mapeador próprio. Pseudo-classes e media queries viram variantes (hover:, md:, group-hover:).",
    code: "@media (min-width:768px)\n→ md:py-3 md:px-6",
    color: "from-cyan-500 to-cyan-700",
  },
  {
    icon: Combine,
    title: "4. Otimização",
    text: "Declarações sobrescritas são removidas, eixos são mesclados (pt+pb → py, w+h → size) e as classes são ordenadas.",
    code: "pt-3 pb-3 px-3\n→ p-3",
    color: "from-fuchsia-500 to-purple-700",
  },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow="Como funciona"
        icon={<Workflow className="size-3.5" />}
        title="Um alfaiate para o seu CSS."
        description="Nada de regex frágil: o Tailor entende a estrutura do CSS e costura cada declaração na utilidade Tailwind certa — tudo no seu navegador, em milissegundos."
      />

      <div className="relative mt-16">
        {/* linha de conexão animada */}
        <motion.div
          aria-hidden
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}
          className="absolute top-[52px] right-[12%] left-[12%] hidden h-px origin-left bg-linear-to-r from-blue-500 via-violet-500 to-fuchsia-500 lg:block"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: i * 0.15, type: "spring", stiffness: 90, damping: 16 }}
            >
              <TiltCard max={7} lift={20} className="rounded-3xl">
                <div className="spotlight glass highlight flex h-full flex-col rounded-3xl p-6">
                  <motion.div
                    whileHover={{ rotate: -8, scale: 1.08 }}
                    className={`relative grid size-14 place-items-center rounded-2xl bg-linear-to-br text-white shadow-xl ${s.color}`}
                  >
                    <s.icon className="size-6" />
                    <span className="absolute inset-0 rounded-2xl ring-1 ring-white/20 ring-inset" />
                  </motion.div>
                  <h3 className="mt-6 text-lg font-semibold text-fg">{s.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{s.text}</p>
                  <pre className="mt-5 rounded-xl border border-line bg-black/[0.03] p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-subtle dark:bg-black/30">{s.code}</pre>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mt-8 grid gap-4 text-sm text-muted md:grid-cols-3"
      >
        {[
          ["Valores fora da escala", "Viram valores arbitrários (p-[13px]) ou são arredondados para o passo mais próximo — você escolhe."],
          ["Propriedades sem equivalente", "São sinalizadas no editor com a linha exata e, se quiser, viram propriedades arbitrárias ([text-shadow:…])."],
          ["Privado por padrão", "A conversão roda 100% no cliente. Nenhum CSS é enviado a servidores — inclusive offline, como PWA."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-line p-5">
            <p className="font-medium text-fg">{t}</p>
            <p className="mt-1.5 leading-relaxed">{d}</p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
