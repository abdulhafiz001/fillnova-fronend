import { ImageResponse } from "next/og";

export const alt = "Fillnova — Forms in. Signed, finished documents out.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0b0b14 0%, #15112a 55%, #23144a 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              F
            </div>
            <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>Fillnova</span>
          </div>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: "rgba(139, 92, 246, 0.2)",
              border: "1px solid rgba(167, 139, 250, 0.35)",
              fontSize: 18,
              color: "#ddd6fe",
            }}
          >
            Powered by Google Gemini AI
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 920 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Forms in. Signed, finished documents out.
          </div>
          <div style={{ fontSize: 26, color: "#cbd5e1", lineHeight: 1.4 }}>
            Map forms to Word &amp; PDF templates, capture e-signatures, and deliver polished documents automatically.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 20, color: "#a5b4fc" }}>
          <span>DOCX + PDF Engine</span>
          <span>&bull;</span>
          <span>Native E-Signatures</span>
          <span>&bull;</span>
          <span>Signed Webhooks</span>
          <span>&bull;</span>
          <span>fillnova.app</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
