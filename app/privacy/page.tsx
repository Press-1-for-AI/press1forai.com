import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BG, INK, LIME } from "@/components/party-line/constants";
import { PRIVACY_COMPLETE, PRIVACY_FACTS as F } from "./facts";

// Short privacy page. Every line states what the code does today or repeats a
// promise the home page already makes. The facts only the owner can give
// (date, legal name, privacy email, how long messages are kept) are in
// facts.ts. Until all four are filled the page is not published at all: it
// answers 404, nothing links to it, and sitemap.ts leaves it out. (A page with
// legal disclosures missing should not be live, even unindexed.)
export const metadata: Metadata = {
  title: "Privacy — Press 1 for AI",
  description: "What the Press 1 for AI website collects and how to ask us to delete it.",
  alternates: { canonical: "/privacy" },
};

const h2 = { fontSize: 24, margin: "40px 0 8px" } as const;
const p = { fontSize: 17, lineHeight: 1.6, margin: "0 0 12px", maxWidth: 680 } as const;

export default function Privacy() {
  if (!PRIVACY_COMPLETE) notFound();
  return (
    <main
      id="main"
      style={{ background: BG, color: INK, minHeight: "100vh", padding: "60px clamp(16px, 5vw, 32px)" }}
    >
      <a href="/" style={{ color: LIME, fontWeight: 700 }}>
        ← press 1 for ai
      </a>
      <h1 style={{ fontSize: "clamp(40px, 8vw, 72px)", margin: "24px 0 8px" }}>privacy</h1>
      {F.updated && <p style={p}>Last updated: {F.updated}</p>}

      <h2 style={h2}>who we are</h2>
      <p style={p}>
        {F.legalName ? `Press 1 for AI is run by ${F.legalName}. ` : ""}To reach us about privacy,
        use the contact form on the home page{F.email ? ` or write to ${F.email}` : ""}.
      </p>

      <h2 style={h2}>what the contact form sends</h2>
      <p style={p}>
        Your name, your email address, the apps you picked and your message. The form sends them
        to Formspree, a form service, which emails them to our inbox. Formspree&apos;s own policy:{" "}
        <a
          href="https://formspree.io/legal/privacy-policy"
          style={{ color: LIME }}
          rel="noreferrer noopener"
          target="_blank"
        >
          formspree.io/legal/privacy-policy
        </a>
        .
      </p>
      <p style={p}>
        We use it to reply to you. Apart from Formspree, which delivers it to us, we don&apos;t
        share it. We don&apos;t sell it or train AI on it.
        {F.retention && ` We keep messages for ${F.retention}, then delete them.`}
      </p>

      <h2 style={h2}>what stays in your browser</h2>
      <p style={p}>
        One setting: whether you turned the sound on or off. It is saved in your browser&apos;s
        local storage and never sent to us. The site sets no cookies and uses no analytics. Like
        most websites, our web host and Formspree may keep standard server logs (such as IP
        addresses).
      </p>

      <h2 style={h2}>deleting your message</h2>
      <p style={p}>
        Send a message through the form on the home page{F.email ? `, or write to ${F.email},` : ""}{" "}
        saying you want your details deleted, and we will delete them.
      </p>
    </main>
  );
}
