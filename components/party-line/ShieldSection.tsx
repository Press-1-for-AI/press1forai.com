import { BG, INK, IRIS, LIME, PINK, SUN, box } from "./constants";

const CARDS: { t: string; c: string; d: string }[] = [
  // Was t: "confuse the algorithm", d: "anonyme feeds big tech just enough
  // noise to blur who you really are. you stay you; their dossier gets
  // amnesia." (an efficacy claim with no proof on the site). OWNER: restore
  // once you can show what Anonyme does.
  {
    t: "privacy, first",
    c: PINK,
    d: "anonyme is our privacy tool for people who are tired of big tech building a file on them. ask us what it does today.",
  },
  {
    t: "monetize your own data",
    c: LIME,
    // Was "lets you pick exactly what you'll expose for AI training — and get
    // paid for it. your data, your call, your cut." (written as if built).
    d: "mineme (coming soon, not built yet) is our plan for letting you choose what you'd share for AI training, and get a cut if you do.",
  },
  {
    t: "consent, on your terms",
    c: IRIS,
    // Was "granular toggles for what leaves your device and what stays."
    // (a feature that does not exist yet).
    d: 'what we design for: clear choices about what leaves your device and what stays. no dark patterns, no shady defaults, no "agree to continue."',
  },
  {
    t: "always, opt-in",
    c: SUN,
    d: "we don't sell your info, we don't sneak-train on it, and we make it trivially easy to walk away with everything you've given us.",
  },
];

export default function ShieldSection() {
  return (
    <section
      id="d2-shield"
      style={{
        padding: "100px 32px",
      }}
    >
      <div
        style={{
          display: "inline-block",
          background: PINK,
          color: BG,
          padding: "6px 14px",
          border: `2px solid ${INK}`,
          fontWeight: 700,
          fontSize: 13,
          letterSpacing: "0.1em",
          transform: "rotate(1deg)",
          marginBottom: 20,
        }}
      >
        ⚡ your data, your rules
      </div>
      <h2
        style={{
          fontSize: "clamp(48px, 8vw, 96px)",
          margin: 0,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          // Was 0.95: the white box behind "double-edged" covered the tail of
          // the "y" above it (white on white), so the line read "uour data".
          // 1.2 keeps the box clear of the line above at 320-1280 px.
          lineHeight: 1.2,
          color: INK,
          overflowWrap: "anywhere", // WCAG 1.4.12 (see Hero.tsx)
        }}
      >
        your data is a{" "}
        <span style={{ background: INK, color: PINK, padding: "0 12px" }}>
          double-edged
        </span>{" "}
        ethernet cable.
      </h2>
      <p
        style={{
          fontSize: 20,
          color: INK,
          maxWidth: 640,
          marginTop: 24,
          lineHeight: 1.4,
          fontWeight: 500,
        }}
      >
        big tech&apos;s been eating it for free. we think you should either keep
        it, or get a cut when you share it — your choice. here&apos;s how we tilt the table
        back.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))",
          gap: 24,
          marginTop: 60,
        }}
      >
        {CARDS.map((c, i) => (
          <div
            key={i}
            style={{
              ...box(c.c, "10px"),
              padding: 32,
              color: INK,
              transform: i % 2 ? "rotate(-0.4deg)" : "rotate(0.4deg)",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                background: c.c,
                border: `2px solid ${INK}`,
                display: "grid",
                placeItems: "center",
                fontSize: 28,
                fontWeight: 700,
                color: BG,
                marginBottom: 20,
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            <h3
              style={{
                fontSize: 28,
                margin: 0,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: INK,
              }}
            >
              {c.t}
            </h3>
            <p
              style={{
                fontSize: 15,
                color: INK,
                marginTop: 12,
                lineHeight: 1.5,
                fontWeight: 500,
              }}
            >
              {c.d}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
