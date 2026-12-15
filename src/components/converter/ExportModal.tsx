"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Download, FileCode2, FileText, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/controls";
import { formatClasses } from "@/lib/converter";
import { copyText, downloadFile } from "@/lib/storage";
import { useToast } from "@/components/providers/ToastProvider";
import { CopyIcon } from "./ActionBar";
import { CodeEditor } from "./CodeEditor";
import { useConverter } from "./ConverterProvider";

type Format = "tsx" | "txt";

export function ExportModal() {
  const { exportOpen, setExportOpen, jsx, display, componentName } = useConverter();
  const { toast } = useToast();
  const [format, setFormat] = useState<Format>("tsx");
  const [copied, setCopied] = useState(false);

  const content = useMemo(() => (format === "tsx" ? jsx : formatClasses(display.rules)), [format, jsx, display.rules]);
  const fileName = format === "tsx" ? `${componentName}.tsx` : "tailwind-classes.txt";

  useEffect(() => {
    if (!exportOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExportOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [exportOpen, setExportOpen]);

  return (
    <AnimatePresence>
      {exportOpen && (
        <motion.div className="fixed inset-0 z-[90] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setExportOpen(false)} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Exportar"
            initial={{ opacity: 0, scale: 0.92, y: 30, rotateX: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            style={{ transformPerspective: 1200 }}
            className="glass-strong highlight border-beam relative flex w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
          >
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
              <div className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-zinc-600 to-zinc-900 text-white shadow-lg shadow-black/20 ring-1 ring-white/10">
                <FileCode2 className="size-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-fg">Exportar</h3>
                <p className="text-xs text-muted">Componente React pronto ou classes em texto.</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Segmented
                  layoutId="seg-export"
                  value={format}
                  onChange={setFormat}
                  options={[
                    { value: "tsx", label: <><FileCode2 className="size-3.5" /> React .tsx</> },
                    { value: "txt", label: <><FileText className="size-3.5" /> Classes .txt</> },
                  ]}
                />
                <Button size="icon" variant="ghost" onClick={() => setExportOpen(false)} aria-label="Fechar">
                  <X className="size-4" />
                </Button>
              </div>
            </div>
            <div className="h-[50vh] min-h-72">
              <CodeEditor
                value={content}
                language={format === "tsx" ? "typescript" : "tailwind"}
                path={format === "tsx" ? `export/${componentName}.tsx` : "export/classes.tw"}
                readOnly
                wordWrap
                ariaLabel="Código exportado"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-4">
              <span className="font-mono text-xs text-subtle">{fileName}</span>
              <div className="ml-auto flex gap-2">
                <Button
                  onClick={async () => {
                    await copyText(content);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                    toast({ title: "Copiado!", description: fileName });
                  }}
                >
                  <CopyIcon copied={copied} />
                  Copiar
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    downloadFile(fileName, content, format === "tsx" ? "text/typescript" : "text/plain");
                    toast({ title: "Download iniciado", description: fileName });
                  }}
                >
                  <Download className="size-4" />
                  Baixar {format === "tsx" ? ".tsx" : ".txt"}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
