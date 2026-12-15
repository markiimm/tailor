import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { DEFAULT_OPTIONS, type ConvertOptions } from "./converter/types";

export interface HistoryItem {
  id: string;
  css: string;
  title: string;
  classCount: number;
  createdAt: number;
  exampleId?: string;
}

const HISTORY_KEY = "tailor:history";
const OPTIONS_KEY = "tailor:options";
const STATS_KEY = "tailor:local-conversions";
export const HISTORY_LIMIT = 10;

const safe = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const loadHistory = (): HistoryItem[] =>
  safe(() => JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as HistoryItem[], []);

export const saveHistory = (items: HistoryItem[]) =>
  safe(() => localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT))), undefined);

export const loadOptions = (): ConvertOptions =>
  safe(() => ({ ...DEFAULT_OPTIONS, ...(JSON.parse(localStorage.getItem(OPTIONS_KEY) ?? "{}") as Partial<ConvertOptions>) }), DEFAULT_OPTIONS);

export const saveOptions = (o: ConvertOptions) => safe(() => localStorage.setItem(OPTIONS_KEY, JSON.stringify(o)), undefined);

export const bumpLocalConversions = (n: number) =>
  safe(() => {
    const cur = Number(localStorage.getItem(STATS_KEY) ?? "0") + n;
    localStorage.setItem(STATS_KEY, String(cur));
    return cur;
  }, 0);

export const getLocalConversions = () => safe(() => Number(localStorage.getItem(STATS_KEY) ?? "0"), 0);

/* ----------------------------- Compartilhamento ----------------------------- */

interface SharePayload {
  c: string;
  o?: Partial<ConvertOptions>;
  e?: string;
}

export function encodeShare(css: string, options: ConvertOptions, exampleId?: string): string {
  const diff: Partial<ConvertOptions> = {};
  for (const k of Object.keys(options) as Array<keyof ConvertOptions>) {
    if (options[k] !== DEFAULT_OPTIONS[k]) (diff as Record<string, unknown>)[k] = options[k];
  }
  const payload: SharePayload = { c: css };
  if (Object.keys(diff).length) payload.o = diff;
  if (exampleId) payload.e = exampleId;
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeShare(hash: string): { css: string; options: ConvertOptions; exampleId?: string } | null {
  const m = /[#&]s=([^&]+)/.exec(hash);
  if (!m) return null;
  return safe(() => {
    const json = decompressFromEncodedURIComponent(m[1]);
    if (!json) return null;
    const p = JSON.parse(json) as SharePayload;
    if (typeof p.c !== "string") return null;
    return { css: p.c, options: { ...DEFAULT_OPTIONS, ...(p.o ?? {}) }, exampleId: p.e };
  }, null);
}

/* -------------------------------- Downloads -------------------------------- */

export function downloadFile(name: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
