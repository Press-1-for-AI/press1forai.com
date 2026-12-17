"use client";

import { useState } from "react";
import { BG, INK, LIME } from "./constants";

const ITEMS = [
  "press 1 → anonyme",
  "press 2 → the button game",
  "press 3 → stockit",
  "press 4 → mineme",
  "press 5 → tiny limp",
  "press ★ → join us",
];

const TRIPLED = [...ITEMS, ...ITEMS, ...ITEMS];

export default function Marquee() {
  // WCAG 2.2.2: moving content that lasts more than 5 seconds needs a pause control.
  const [paused, setPaused] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        background: LIME,
        borderTop: `2px solid ${INK}`,
        borderBottom: `2px solid ${INK}`,
        padding: "18px 0",
        overflow: "hidden",
      }}
    >
      {/* Screen readers get the list once; the moving copy is decorative. */}
      <ul className="d2-sr-only">
        {ITEMS.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div
        className="d2-marquee"
        aria-hidden="true"
        style={{
          display: "flex",
          gap: 40,
          whiteSpace: "nowrap",
          fontWeight: 700,
          fontSize: 22,
          color: BG,
          letterSpacing: "-0.01em",
          animationPlayState: paused ? "paused" : "running",
        }}
      >
        {TRIPLED.map((t, i) => (
          <span key={i}>★ {t}</span>
        ))}
      </div>
      <button
        type="button"
        className="d2-marquee-toggle"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label="Pause scrolling list"
        style={{
          position: "absolute",
          right: 8,
          top: "50%",
          transform: "translateY(-50%)",
          minWidth: 44,
          minHeight: 44,
          background: BG,
          color: LIME,
          border: `2px solid ${BG}`,
          borderRadius: 0,
          fontSize: 16,
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        {paused ? "▶" : "❚❚"}
      </button>
    </div>
  );
}
