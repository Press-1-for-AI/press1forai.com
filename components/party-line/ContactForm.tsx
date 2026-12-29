"use client";

import { useId, useState, type CSSProperties, type FormEvent } from "react";
import { play } from "@/lib/sounds";
import { useEffect, useRef } from "react";

const ENDPOINT = "https://formspree.io/f/xyklondq";

const INTERESTS: { id: string; label: string }[] = [
  { id: "anonyme", label: "Anonyme" },
  { id: "button_game", label: "The Button Game" },
  { id: "stockit", label: "Stockit" },
  { id: "other", label: "Other" },
];

export type FormTheme = {
  bg: string;
  inputBg: string;
  fg: string;
  fgDim: string;
  accent: string;
  border: string;
  err: string;
  btnBg: string;
  btnFg: string;
  font: string;
  labelCase: CSSProperties["textTransform"];
  labelSpacing: string;
  radius: number;
};

export default function ContactForm({ theme }: { theme: FormTheme }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [interests, setInterests] = useState<Record<string, boolean>>({});
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const t = theme;
  const uid = useId();
  const ids = {
    interests: `${uid}-interests`,
    name: `${uid}-name`,
    email: `${uid}-email`,
    message: `${uid}-message`,
    error: `${uid}-error`,
  };

  const toggleInterest = (id: string) =>
    setInterests((x) => ({ ...x, [id]: !x[id] }));

  // "ask about <app> →" on an app card announces the app (AppsSection), so
  // the form arrives with that app already picked (or "Other" for apps not in
  // the list) and the message box starts with "About <app>: ". It only adds a
  // pick, never removes one, and never changes text the visitor typed: the
  // start is replaced only while the box still holds exactly the start we
  // wrote. Without JavaScript the link still jumps here and nothing is filled.
  const autoStart = useRef("");
  useEffect(() => {
    const onAsk = (e: Event) => {
      const app = (e as CustomEvent<string>).detail;
      const hit = INTERESTS.find((i) => i.label === app);
      setInterests((x) => ({ ...x, [hit ? hit.id : "other"]: true }));
      const start = `About ${app}: `;
      // React runs the updater later, so it gets the start written before
      // this click, not the ref (which already holds the new one by then).
      const before = autoStart.current;
      autoStart.current = start;
      setMsg((m) => (m === "" || m === before ? start : m));
    };
    window.addEventListener("p1:ask-about", onAsk);
    return () => window.removeEventListener("p1:ask-about", onAsk);
  }, []);

  // The thank-you replaces the form, so focus moves to it once, when it appears.
  const sentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sent) sentRef.current?.focus();
  }, [sent]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const picked = Object.keys(interests).filter((k) => interests[k]);
    if (picked.length === 0) {
      setError("Pick at least one thing you want to hear about.");
      return;
    }
    if (honeypot) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append("email", email);
      body.append("name", name);
      body.append("message", msg);
      body.append("interests", picked.join(", "));
      body.append("_subject", `press1forai.com · ${picked.join(", ")}`);
      body.append("_gotcha", honeypot);
      const res = await fetch(ENDPOINT, {
        method: "POST",
        body,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error("Formspree rejected the submission.");
      play("chime");
      setSent(true);
    } catch {
      // Was "...or email us directly." with no address anywhere on the site.
      // OWNER: add a contact address here if you want one shown.
      setError("Couldn't send. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const labelStyle: CSSProperties = {
    fontSize: 11,
    letterSpacing: t.labelSpacing,
    textTransform: t.labelCase,
    color: t.fgDim,
    marginBottom: 6,
    display: "block",
    fontFamily: t.font,
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    background: t.inputBg,
    border: `1px solid ${t.border}`,
    borderRadius: t.radius,
    color: t.fg,
    padding: "12px 14px",
    fontSize: 14,
    fontFamily: t.font,
    // No outline: "none" here: the focus ring in globals.css must show.
  };

  if (sent) {
    return (
      <div
        // Focus moves here and screen readers announce it, because the form
        // the visitor was in has just been replaced by this message.
        role="status"
        tabIndex={-1}
        ref={sentRef}
        style={{
          padding: 28,
          border: `1.5px solid ${t.accent}`,
          background: t.bg,
          color: t.fg,
          borderRadius: t.radius,
          fontFamily: t.font,
        }}
      >
        <div style={{ fontSize: 32, marginBottom: 10 }}>📞</div>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
          Got it. We&apos;ll get back to you by email.
        </div>
        {/* Was "We'll ring back. Usually within one business day.": the form
            asks for no phone number, and nobody has agreed to a reply time.
            OWNER: add a reply time here once the person answering agrees. */}
        <div style={{ color: t.fgDim, fontSize: 14 }}>
          Check your spam folder if you don&apos;t hear from us.
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      style={{ display: "grid", gap: 14, fontFamily: t.font }}
    >
      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        style={{
          position: "absolute",
          left: "-9999px",
          opacity: 0,
          pointerEvents: "none",
          height: 0,
        }}
        aria-hidden="true"
      />

      <div>
        <div id={ids.interests} style={labelStyle}>
          What are you interested in?{" "}
          <span style={{ color: t.err }} aria-hidden="true">*</span>
          <span className="d2-sr-only"> (required, pick at least one)</span>
        </div>
        <div
          role="group"
          aria-labelledby={ids.interests}
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
          }}
        >
          {INTERESTS.map((i) => {
            const on = !!interests[i.id];
            return (
              <button
                key={i.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  toggleInterest(i.id);
                  play("softClick");
                }}
                style={{
                  textAlign: "left",
                  padding: "10px 12px",
                  border: `1.5px solid ${on ? t.accent : t.border}`,
                  background: on ? t.accent : t.inputBg,
                  color: on ? t.btnFg : t.fg,
                  borderRadius: t.radius,
                  fontFamily: t.font,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  transition: "all 0.12s",
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    border: `1.5px solid ${on ? t.btnFg : t.border}`,
                    background: on ? t.btnFg : "transparent",
                    color: on ? t.accent : "transparent",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 12,
                    fontWeight: 700,
                    lineHeight: 1,
                  }}
                >
                  {on ? "✓" : ""}
                </span>
                {i.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
        }}
      >
        <div>
          <label htmlFor={ids.name} style={labelStyle}>Your name</label>
          <input
            id={ids.name}
            name="name"
            autoComplete="name"
            style={inputStyle}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor={ids.email} style={labelStyle}>
            Email <span style={{ color: t.err }} aria-hidden="true">*</span>
          </label>
          <input
            id={ids.email}
            name="email"
            autoComplete="email"
            required
            type="email"
            style={inputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor={ids.message} style={labelStyle}>Message</label>
        <textarea
          id={ids.message}
          name="message"
          rows={4}
          style={{ ...inputStyle, resize: "vertical" }}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="what's on your mind?"
        />
      </div>

      {error && (
        <div
          id={ids.error}
          role="alert"
          style={{
            color: t.err,
            fontSize: 13,
            padding: "10px 14px",
            border: `1px solid ${t.err}`,
            background: `${t.err}15`,
            borderRadius: t.radius,
          }}
        >
          ⚠ {error}
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        style={{
          background: busy ? t.border : t.btnBg,
          color: t.btnFg,
          border: "none",
          borderRadius: t.radius,
          padding: "16px 28px",
          fontSize: 14,
          fontWeight: 800,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          fontFamily: t.font,
          cursor: busy ? "wait" : "pointer",
          justifySelf: "start",
        }}
      >
        {busy ? "Transmitting…" : "Transmit ▸"}
      </button>
    </form>
  );
}
