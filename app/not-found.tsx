import type { Metadata } from "next";
import { BG, INK, LIME, PINK } from "@/components/party-line/constants";

export const metadata: Metadata = {
  title: "Wrong number — Press 1 for AI",
  robots: { index: false },
  alternates: { canonical: null },
};

// Shown for any address that doesn't exist on the site.
export default function NotFound() {
  return (
    <main
      style={{
        background: BG,
        color: INK,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "60px 32px",
      }}
    >
      <div
        style={{
          display: "inline-block",
          alignSelf: "flex-start",
          background: LIME,
          color: BG,
          padding: "6px 14px",
          border: `2px solid ${INK}`,
          fontWeight: 700,
          fontSize: 13,
          letterSpacing: "0.1em",
        }}
      >
        error 404
      </div>
      <h1
        style={{
          fontSize: "clamp(48px, 10vw, 120px)",
          margin: "24px 0 16px",
          fontWeight: 700,
          letterSpacing: "-0.04em",
          lineHeight: 0.95,
        }}
      >
        wrong number.
      </h1>
      <p style={{ fontSize: 20, maxWidth: 540, lineHeight: 1.4, margin: 0 }}>
        that page doesn&apos;t exist (or hung up). try the front desk instead.
      </p>
      <p style={{ marginTop: 32 }}>
        <a
          href="/"
          style={{
            display: "inline-block",
            background: PINK,
            color: BG,
            border: `2px solid ${INK}`,
            padding: "16px 28px",
            fontWeight: 700,
            fontSize: 16,
            boxShadow: `8px 8px 0 ${INK}`,
            textDecoration: "none",
          }}
        >
          → back to the home page
        </a>
      </p>
    </main>
  );
}
