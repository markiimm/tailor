import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #fafafa 0%, #d4d4d8 55%, #71717a 100%)", position: "relative" }}>
        <div style={{ position: "absolute", top: 58, left: 45, width: 90, height: 15, borderRadius: 99, background: "#0a0a0a" }} />
        <div style={{ position: "absolute", top: 58, left: 82, width: 16, height: 76, borderRadius: 99, background: "#0a0a0a" }} />
      </div>
    ),
    size,
  );
}
