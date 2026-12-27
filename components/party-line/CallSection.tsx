"use client";

import ContactForm from "./ContactForm";
import { BG, INK, PINK, SUN } from "./constants";

// privacyLinked comes from the server (PartyLine), so the privacy facts file is
// never bundled into this client component.
export default function CallSection({ privacyLinked }: { privacyLinked: boolean }) {
  return (
    <section
      id="d2-call"
      tabIndex={-1}
      aria-labelledby="d2-call-title"
      style={{
        outline: "none",
        padding: "100px 32px",
        background: SUN,
        color: BG,
        borderTop: `2px solid ${INK}`,
        borderBottom: `2px solid ${INK}`,
      }}
    >
      <div style={{ maxWidth: 800 }}>
        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.1em",
            marginBottom: 12,
          }}
        >
          [ dial us up ]
        </div>
        <h2
          id="d2-call-title"
          style={{
            // Below 373px wide the size drops from 56px to 15vw (48px at 320) so
            // "something" fits on one line; 373px and up is unchanged. Under
            // user text spacing (WCAG 1.4.12) a long word may then break.
            fontSize: "clamp(min(15vw, 56px), 10vw, 140px)",
            margin: 0,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 0.9,
            overflowWrap: "anywhere",
          }}
        >
          let&apos;s make
          <br />
          <span
            style={{
              textDecoration: "underline",
              textDecorationThickness: 8,
            }}
          >
            something loud.
          </span>
        </h2>
        <p
          style={{
            fontSize: 20,
            marginTop: 24,
            maxWidth: 540,
            fontWeight: 600,
            lineHeight: 1.4,
          }}
        >
          tell us what you want to hear about. we&apos;ll send a short,
          non-annoying note when we&apos;ve got news.
        </p>
        <div
          style={{
            marginTop: 32,
            maxWidth: 640,
            background: BG,
            color: INK,
            border: `2px solid ${INK}`,
            padding: 28,
            boxShadow: `8px 8px 0 ${PINK}`,
          }}
        >
          <ContactForm
            theme={{
              bg: BG,
              inputBg: BG,
              fg: INK,
              fgDim: "rgba(255,255,255,0.7)",
              accent: PINK,
              border: INK,
              btnBg: PINK,
              // Dark text on pink: white was 3.4:1, dark is 5.6:1 (AA).
              btnFg: BG,
              font: "inherit",
              radius: 0,
              labelCase: "lowercase",
              labelSpacing: "0.02em",
              err: PINK,
            }}
          />
        </div>
        <p
          style={{
            marginTop: 16,
            maxWidth: 640,
            fontSize: 12,
            lineHeight: 1.5,
            color: "rgba(15,15,15,0.75)",
            fontWeight: 600,
          }}
        >
          your message goes to our inbox via{" "}
          <a
            href="https://formspree.io/legal/privacy-policy"
            target="_blank"
            rel="noreferrer noopener"
            style={{ color: BG, textDecoration: "underline" }}
          >
            formspree
          </a>
          . we don&apos;t share it, sell it, or train AI on it — and we&apos;ll
          forget you the moment you ask (just send a message through this
          form).
          {/* Linked only once the privacy page is complete (app/privacy/facts.ts). */}
          {privacyLinked && (
            <>
              {" "}details:{" "}
              <a href="/privacy" style={{ color: BG, textDecoration: "underline" }}>
                privacy
              </a>
              .
            </>
          )}
        </p>
      </div>
    </section>
  );
}
