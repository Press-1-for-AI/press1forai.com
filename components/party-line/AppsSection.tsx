"use client";

import { play } from "@/lib/sounds";
import { jumpTo } from "./jump";
import { BG, INK, LIME, PINK, SUN } from "./constants";
import { APPS, type App, type Status } from "./apps-data";

const STATUS_BG: Record<Status, string> = {
  live: LIME,
  beta: SUN,
  "pre-alpha": PINK,
};

const FEATURED = APPS.filter((a) => a.status !== "pre-alpha");
const SOON = APPS.filter((a) => a.status === "pre-alpha");

function Card({ a, featured }: { a: App; featured: boolean }) {
  return (
    <div
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translate(-4px, -4px)";
        play("blip");
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "none";
      }}
      style={{
        background: BG,
        color: INK,
        border: `3px solid ${INK}`,
        boxShadow: `10px 10px 0 ${a.color}`,
        padding: featured ? 36 : 24,
        transition: "transform 0.2s",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <span
          style={{
            background: a.color,
            color: BG,
            padding: "4px 10px",
            border: `2px solid ${INK}`,
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          #{a.num}
        </span>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.2em",
            // Dark text: white on lime/yellow/pink was 1.2-3.4:1 (WCAG AA needs 4.5:1).
            color: BG,
            background: STATUS_BG[a.status],
            padding: "3px 8px",
            border: `2px solid ${INK}`,
          }}
        >
          ● {a.status.toUpperCase()}
        </span>
      </div>
      <h3
        style={{
          // 12.5vw is 44px at 352px wide, so 352px and up is unchanged; at 320 the
          // featured title is 40px and still fits on one line. Under user text
          // spacing (WCAG 1.4.12) a long name may then break.
          fontSize: featured ? "min(44px, 12.5vw)" : 30,
          margin: "20px 0 4px",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineHeight: 0.95,
          overflowWrap: "anywhere",
        }}
      >
        {a.name}
      </h3>
      <div
        style={{
          fontSize: 12,
          color: a.color,
          fontWeight: 700,
          marginBottom: 14,
        }}
      >
        {a.sub}
      </div>
      <p
        style={{
          fontSize: featured ? 16 : 14,
          lineHeight: 1.4,
          color: INK,
          marginBottom: 16,
          flex: 1,
        }}
      >
        {a.blurb}
      </p>
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: 0,
          display: "grid",
          gap: 4,
        }}
      >
        {a.status === "pre-alpha" && (
          <li style={{ fontSize: 12, color: INK, fontWeight: 700, letterSpacing: "0.1em" }}>
            PLANNED:
          </li>
        )}
        {a.bullets.map((b) => (
          <li key={b} style={{ fontSize: 12, color: INK, fontWeight: 600 }}>
            → {b}
          </li>
        ))}
      </ul>
      {/* Until each app has its own page, this goes to the contact form. */}
      <a
        href="#d2-call"
        onClick={(e) => {
          e.stopPropagation();
          play("chime");
          jumpTo(e, "d2-call");
          // The contact form picks this app for the visitor (ContactForm).
          window.dispatchEvent(new CustomEvent("p1:ask-about", { detail: a.name }));
        }}
        style={{
          marginTop: 20,
          display: "block",
          textAlign: "center",
          textDecoration: "none",
          width: "100%",
          background: a.color,
          border: `2px solid ${INK}`,
          color: BG,
          padding: "12px",
          fontWeight: 700,
          fontSize: 13,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        ask about {a.name} →
      </a>
    </div>
  );
}

export default function AppsSection() {
  return (
    <section
      id="d2-apps"
      tabIndex={-1}
      aria-labelledby="d2-apps-title"
      style={{
        outline: "none",
        padding: "100px 32px",
        background: INK,
        color: BG,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 20,
          marginBottom: 40,
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 18 }}>[ apps ]</span>
        <h2
          id="d2-apps-title"
          style={{
            fontSize: "clamp(40px, 7vw, 72px)",
            margin: 0,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 1,
            overflowWrap: "anywhere", // WCAG 1.4.12 (see Hero.tsx)
          }}
        >
          five things
          <span style={{ background: PINK, color: INK, padding: "0 10px" }}>
            ...and counting.
          </span>
        </h2>
      </div>

      {/* minmax(0, 1fr): the column may not grow wider than the section, so a
          card never pushes the page sideways (WCAG 1.4.12 at 320px). */}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 24 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
            gap: 24,
          }}
        >
          {FEATURED.map((a) => (
            <Card key={a.num} a={a} featured />
          ))}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 16,
            marginTop: 24,
            paddingTop: 16,
            borderTop: `2px dashed ${PINK}`,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              background: PINK,
              color: BG,
              padding: "4px 12px",
              border: `2px solid ${INK}`,
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: "0.15em",
            }}
          >
            ⏳ ON THE LINE
          </span>
          {/* Was color INK (white) on this white section: the line was invisible
              (1:1 contrast). Dark text on white is 19:1. */}
          <span style={{ fontSize: 14, color: BG, fontWeight: 600 }}>
            coming soon — ask us about them
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))",
            gap: 20,
          }}
        >
          {SOON.map((a) => (
            <Card key={a.num} a={a} featured={false} />
          ))}
        </div>
      </div>
    </section>
  );
}
