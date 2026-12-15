"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Segmented, Switch } from "@/components/ui/controls";
import { useConverter } from "./ConverterProvider";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[11px] font-medium tracking-wide text-subtle uppercase">{label}</span>
      {children}
    </div>
  );
}

const Divider = () => <span className="hidden h-6 w-px bg-line xl:block" aria-hidden />;

export function SettingsBar() {
  const { options, setOption } = useConverter();
  const [open, setOpen] = useState(false);
  const [lastPrefix, setLastPrefix] = useState(options.prefix || "tw");

  const controls = (p: string) => (
    <>
      <Field label="Versão">
        <Segmented
          layoutId={`${p}seg-version`}
          value={options.version}
          onChange={(v) => setOption("version", v)}
          options={[
            { value: 3, label: "v3" },
            { value: 4, label: "v4" },
          ]}
        />
      </Field>
      <Divider />
      <Field label="Valores">
        <Segmented
          layoutId={`${p}seg-values`}
          value={options.valueMode}
          onChange={(v) => setOption("valueMode", v)}
          options={[
            { value: "arbitrary", label: "Arbitrários", title: "Valores fora da escala viram p-[13px]" },
            { value: "nearest", label: "Arredondar", title: "Arredonda para o valor mais próximo da escala" },
          ]}
        />
      </Field>
      <Divider />
      <Field label="Cores">
        <Segmented
          layoutId={`${p}seg-colors`}
          value={options.colorMode}
          onChange={(v) => setOption("colorMode", v)}
          options={[
            { value: "keep", label: "Manter hex", title: "bg-[#1e293b]" },
            { value: "palette", label: "Paleta", title: "Converte para a cor Tailwind mais próxima (CIELAB)" },
          ]}
        />
      </Field>
      <Divider />
      <div className="flex items-center gap-2">
        <Switch
          checked={!!options.prefix}
          onChange={(v) => setOption("prefix", v ? lastPrefix || "tw" : "")}
          label="Prefixo"
          hint="Adiciona um prefixo às classes (ex.: tw-)"
        />
        <AnimatePresence initial={false}>
          {options.prefix && (
            <motion.input
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 64, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              value={options.prefix}
              aria-label="Prefixo das classes"
              onChange={(e) => {
                const v = e.target.value.replace(/[^a-z0-9_-]/gi, "").slice(0, 12);
                setLastPrefix(v);
                setOption("prefix", v);
              }}
              className="h-7 rounded-lg border border-line-strong bg-fg/[0.04] px-2 font-mono text-xs text-fg outline-none focus:border-violet-400/60 focus:ring-2 focus:ring-violet-400/20"
            />
          )}
        </AnimatePresence>
      </div>
      <Switch checked={options.optimize} onChange={(v) => setOption("optimize", v)} label="Otimizar" hint="Remove redundâncias, mescla eixos e ordena as classes" />
      <Switch checked={options.important} onChange={(v) => setOption("important", v)} label="!important" hint="Mantém !important do CSS original" />
    </>
  );

  return (
    <div className="glass highlight rounded-2xl">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-fg lg:hidden"
        aria-expanded={open}
      >
        <SlidersHorizontal className="size-4 text-violet-400" />
        Configurações
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="ml-auto">
          <ChevronDown className="size-4 text-muted" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden lg:hidden"
          >
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line px-4 py-4">{controls("m-")}</div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="hidden flex-wrap items-center justify-center gap-x-5 gap-y-3 px-5 py-3 lg:flex">
        <SlidersHorizontal className="size-4 text-violet-400" aria-hidden />
        {controls("d-")}
      </div>
    </div>
  );
}
