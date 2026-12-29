import { ImageResponse } from "next/og";
import { BG, INK, LIME, PINK } from "@/components/party-line/constants";

// Link-preview card for chats and social apps (1200x630).
export const alt = "Press 1 for AI — AI that's actually fun.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: BG,
          color: INK,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          fontWeight: 700,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              background: LIME,
              color: BG,
              border: `4px solid ${INK}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 48,
              transform: "rotate(-5deg)",
            }}
          >
            1
          </div>
          <div style={{ fontSize: 44 }}>press 1 for ai</div>
        </div>
        <div style={{ display: "flex", fontSize: 110, marginTop: 48, letterSpacing: "-0.04em" }}>
          AI that&apos;s
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 110, letterSpacing: "-0.04em" }}>
          <span style={{ background: PINK, color: BG, padding: "0 20px" }}>actually</span>
          <span style={{ marginLeft: 28 }}>fun.</span>
        </div>
      </div>
    ),
    size,
  );
}
