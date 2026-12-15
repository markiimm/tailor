import { ImageResponse } from "next/og";

export const alt = "Tailor — CSS para Tailwind, sob medida";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#070707", color: "white", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -200, left: -100, width: 700, height: 700, borderRadius: 999, background: "radial-gradient(circle, rgba(255,255,255,0.16), transparent 65%)" }} />
        <div style={{ position: "absolute", top: -150, right: -150, width: 700, height: 700, borderRadius: 999, background: "radial-gradient(circle, rgba(255,255,255,0.16), transparent 65%)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg, #fafafa 0%, #d4d4d8 55%, #71717a 100%)", display: "flex", position: "relative" }}>
            <div style={{ position: "absolute", top: 19, left: 16, width: 32, height: 6, borderRadius: 9, background: "#0a0a0a" }} />
            <div style={{ position: "absolute", top: 19, left: 29, width: 6, height: 28, borderRadius: 9, background: "#0a0a0a" }} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>Tailor</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>CSS em Tailwind,</div>
          <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -4, lineHeight: 1.1, color: "#a1a1aa" }}>sob medida.</div>
          <div style={{ marginTop: 28, fontSize: 30, color: "#a1a1aa" }}>Conversão em tempo real · nesting · media queries · React</div>
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 24, fontFamily: "monospace" }}>
          <div style={{ padding: "10px 18px", borderRadius: 12, background: "rgba(255,255,255,.06)", color: "#93c5fd" }}>padding: 12px 24px</div>
          <div style={{ padding: "10px 18px", color: "#71717a" }}>→</div>
          <div style={{ padding: "10px 18px", borderRadius: 12, background: "rgba(255,255,255,0.03)", color: "#67e8f9" }}>py-3 px-6</div>
        </div>
      </div>
    ),
    size,
  );
}
