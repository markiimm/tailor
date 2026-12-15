export type TwVersion = 3 | 4;

export interface ConvertOptions {
  /** Versão alvo do Tailwind */
  version: TwVersion;
  /** Valores fora da escala: usar arbitrários (`p-[13px]`) ou arredondar para a escala */
  valueMode: "arbitrary" | "nearest";
  /** Cores: manter hex arbitrário ou converter para a paleta Tailwind mais próxima */
  colorMode: "keep" | "palette";
  /** Prefixo das classes (vazio = sem prefixo) */
  prefix: string;
  /** Remove redundâncias, mescla eixos (px/py → p) e ordena as classes */
  optimize: boolean;
  /** Respeita `!important` do CSS original */
  important: boolean;
}

export const DEFAULT_OPTIONS: ConvertOptions = {
  version: 4,
  valueMode: "arbitrary",
  colorMode: "palette",
  prefix: "",
  optimize: true,
  important: true,
};

/** Uma utilidade Tailwind ainda sem variantes/prefixo. */
export interface Token {
  /** Chave de conflito: dois tokens com o mesmo grupo se sobrescrevem */
  group: string;
  /** Classe sem variantes, sem prefixo e sem sinal negativo */
  cls: string;
  /** Namespace (ex.: `pt`) — usado para mesclar eixos */
  ns?: string;
  /** Valor (ex.: `4`) — usado para mesclar eixos */
  val?: string;
  neg?: boolean;
  /** Ordem de exibição (derivada da propriedade CSS) */
  order?: number;
}

export interface Unsupported {
  property: string;
  value: string;
  selector: string;
  line?: number;
  column?: number;
  reason: string;
  /** Classe de fallback gerada como propriedade arbitrária */
  fallback?: string;
}

export interface RuleResult {
  selector: string;
  classes: string[];
  /** Tag HTML sugerida para o elemento */
  tag: string;
  /** Classe principal do seletor (ex.: `btn` para `.card .btn`) */
  key?: string;
  line?: number;
}

export interface ConvertResult {
  rules: RuleResult[];
  unsupported: Unsupported[];
  classCount: number;
  declarationCount: number;
  convertedCount: number;
  time: number;
  error?: { message: string; line?: number; column?: number };
}
