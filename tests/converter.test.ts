import { describe, expect, it } from "vitest";
import { convert, DEFAULT_OPTIONS } from "@/lib/converter";
import type { ConvertOptions } from "@/lib/converter/types";

const classes = (css: string, opcoes: Partial<ConvertOptions> = {}) =>
  convert(css, { ...DEFAULT_OPTIONS, ...opcoes }).rules.flatMap((r) => r.classes);
const de = (declaracoes: string, opcoes?: Partial<ConvertOptions>) => classes(`.a { ${declaracoes} }`, opcoes);

describe("conversor", () => {
  it("mescla eixos e dimensões iguais", () => {
    expect(de("padding: 12px 24px")).toEqual(expect.arrayContaining(["py-3", "px-6"]));
    expect(de("padding: 16px")).toEqual(["p-4"]);
    expect(de("width: 20px; height: 20px")).toEqual(["size-5"]);
  });

  it("usa valor arbitrário ou arredonda, conforme a opção", () => {
    expect(de("padding: 13px")).toEqual(["p-[13px]"]);
    expect(de("padding: 13px", { valueMode: "nearest" })).toEqual(["p-3.5"]);
  });

  it("aproxima a cor da paleta ou mantém o hex", () => {
    expect(de("color: #4f46e5")).toEqual(["text-indigo-600"]);
    expect(de("color: #4f46e5", { colorMode: "keep" })[0]).toMatch(/^text-\[#4f46e5\]$/i);
  });

  it("entende estados, media query e grupo", () => {
    expect(classes(".b { &:hover { transform: translateY(-2px) } }")).toEqual(["hover:-translate-y-0.5"]);
    expect(classes(".b { @media (min-width: 768px) { padding: 16px } }")).toEqual(["md:p-4"]);
    expect(classes(".card:hover .title { color: #4f46e5 }")).toEqual(
      expect.arrayContaining(["group", "group-hover:text-indigo-600"]),
    );
  });

  it("respeita as diferenças entre Tailwind v3 e v4", () => {
    const degrade = "background: linear-gradient(to right, #3b82f6, #8b5cf6)";
    expect(de(degrade, { version: 4 })).toContain("bg-linear-to-r");
    expect(de(degrade, { version: 3 })).toContain("bg-gradient-to-r");
    expect(de("padding: 16px", { version: 3, prefix: "tw" })).toEqual(["tw-p-4"]);
    expect(de("padding: 16px", { version: 4, prefix: "tw" })).toEqual(["tw:p-4"]);
  });

  it("avisa o que não consegue converter, com a linha", () => {
    const { unsupported } = convert("\n@keyframes x { from { opacity: 0 } }", DEFAULT_OPTIONS);
    expect(unsupported).toEqual([expect.objectContaining({ property: "@keyframes", line: 2 })]);
  });

  it("não quebra com CSS vazio ou incompleto", () => {
    expect(convert("", DEFAULT_OPTIONS).classCount).toBe(0);
    expect(() => convert(".a { color: ", DEFAULT_OPTIONS)).not.toThrow();
  });
});
