"use client";

import { play } from "@/lib/sounds";
import { jumpTo } from "./jump";
import { BG, INK, IRIS, LIME, PINK, SUN, box } from "./constants";
import { COUNTS, countWord } from "./apps-data";

const STATS: { n: string; l: string; c: string }[] = [
  // Was "3 apps shipped". Counted from the app list (apps-data.ts), so it
  // always matches the badges on the cards. OWNER: put back a shipped count
  // once confirmed.
  { n: `${COUNTS.live}·${COUNTS.beta}·${COUNTS.soon}`, l: "live · beta · coming soon", c: PINK },
  { n: "0", l: "dark patterns", c: LIME },
  { n: "∞", l: "vibes", c: IRIS },
  { n: "24/7", l: "mild paranoia", c: SUN },
];

export default function Hero() {
  return (
    <section
      style={{
        padding: "60px 32px 80px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        aria-hidden
        className="d2-spin-cw d2-shape"
        style={{
          position: "absolute",
          top: 80,
          right: 60,
          width: 120,
          height: 120,
          background: IRIS,
          border: `2px solid ${INK}`,
        }}
      />
      <div
        aria-hidden
        className="d2-bob d2-shape"
        style={{
          position: "absolute",
          top: 120,
          right: 220,
          width: 70,
          height: 70,
          borderRadius: "50%",
          background: SUN,
          border: `2px solid ${INK}`,
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        aria-hidden
        className="d2-spin-ccw d2-shape"
        style={{
          position: "absolute",
          top: 40,
          left: "45%",
          width: 60,
          height: 60,
          background: PINK,
          border: `2px solid ${INK}`,
          clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
        }}
      />

      <div
        style={{
          display: "inline-block",
          background: LIME,
          color: BG,
          padding: "6px 14px",
          border: `2px solid ${INK}`,
          fontWeight: 700,
          fontSize: 13,
          letterSpacing: "0.1em",
          transform: "rotate(-2deg)",
          marginBottom: 24,
          position: "relative",
        }}
      >
        ⚡ now with 100% more audacity
      </div>

      <h1
        style={{
          fontSize: "clamp(64px, 11vw, 180px)",
          fontWeight: 700,
          lineHeight: 0.88,
          margin: 0,
          color: INK,
          letterSpacing: "-0.04em",
          position: "relative",
          // WCAG 1.4.12: with wider letter spacing a single big word can be
          // wider than a small phone; let it break instead of scrolling sideways.
          overflowWrap: "anywhere",
        }}
      >
        AI that&apos;s
        <br />
        <span
          style={{
            background: PINK,
            color: BG,
            // Bottom padding: with the headline's tight line height the tail of
            // the "y" hung below the pink box, dark on the dark page, so the word
            // read "actuallu". The box now covers it.
            padding: "0 12px 0.18em",
            display: "inline-block",
            transform: "rotate(-1deg)",
          }}
        >
          actually
        </span>
        &nbsp;
        <em style={{ fontStyle: "italic", fontWeight: 700 }}>fun.</em>
      </h1>

      <p
        style={{
          fontSize: 22,
          lineHeight: 1.4,
          maxWidth: 620,
          marginTop: 40,
          color: INK,
          fontWeight: 500,
          position: "relative",
        }}
      >
        We make small AI apps: a privacy tool, a prompt-injection training
        game, and {countWord(COUNTS.soon)} more on the way. We build software that thinks faster
        than your group chat. Also:
        you&apos;re probably missing out. Just saying.
      </p>

      <div
        style={{
          display: "flex",
          gap: 16,
          marginTop: 40,
          flexWrap: "wrap",
          position: "relative",
        }}
      >
        <a
          href="#d2-apps"
          onClick={(e) => {
            play("boom");
            jumpTo(e, "d2-apps");
          }}
          style={{
            ...box(PINK),
            display: "inline-block",
            textDecoration: "none",
            color: INK,
            padding: "18px 32px",
            fontWeight: 700,
            fontSize: 16,
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "transform 0.15s",
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.transform = "translate(4px,4px)";
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = "none";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "none";
          }}
        >
          → show me the goods
        </a>
        <a
          href="#d2-call"
          onClick={(e) => {
            play("click");
            jumpTo(e, "d2-call");
          }}
          style={{
            display: "inline-block",
            textDecoration: "none",
            background: LIME,
            border: `2px solid ${INK}`,
            color: BG,
            padding: "18px 32px",
            fontWeight: 700,
            fontSize: 16,
            cursor: "pointer",
            fontFamily: "inherit",
            boxShadow: `8px 8px 0 ${INK}`,
          }}
        >
          get in touch ⚡
        </a>
      </div>

      <div
        style={{
          marginTop: 80,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))",
          gap: 16,
          position: "relative",
        }}
      >
        {STATS.map((s, i) => (
          <div
            key={i}
            style={{
              ...box(s.c, "6px"),
              padding: 20,
              background: BG,
            }}
          >
            <div
              style={{
                fontSize: 48,
                fontWeight: 700,
                color: s.c,
                lineHeight: 1,
                letterSpacing: "-0.03em",
              }}
            >
              {s.n}
            </div>
            <div
              style={{
                fontSize: 13,
                color: INK,
                fontWeight: 600,
                marginTop: 6,
              }}
            >
              {s.l}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
