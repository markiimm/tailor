import { ImageResponse } from "next/og";

export const dynamic = "force-static";

const SIZES = ["192", "512", "maskable"];

export function generateStaticParams() {
  return SIZES.map((size) => ({ size }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  const maskable = size === "maskable";
  const px = maskable ? 512 : Number(size) || 512;
  const pad = maskable ? px * 0.2 : px * 0.08;
  const inner = px - pad * 2;
  return new ImageResponse(
    (
      <div style={{ width: px, height: px, display: "flex", alignItems: "center", justifyContent: "center", background: maskable ? "#070707" : "transparent" }}>
        <div
          style={{
            width: inner,
            height: inner,
            borderRadius: inner * 0.28,
            background: "linear-gradient(135deg, #fafafa 0%, #d4d4d8 55%, #71717a 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div style={{ position: "absolute", top: inner * 0.3, left: inner * 0.25, width: inner * 0.5, height: inner * 0.085, borderRadius: inner, background: "#0a0a0a" }} />
          <div style={{ position: "absolute", top: inner * 0.3, left: inner * 0.4575, width: inner * 0.085, height: inner * 0.42, borderRadius: inner, background: "#0a0a0a" }} />
        </div>
      </div>
    ),
    { width: px, height: px },
  );
}
