import type { Metadata } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import AudioToggle from "@/components/AudioToggle";
import BackgroundMusic from "@/components/BackgroundMusic";
import { APPS, COUNTS, countWord } from "@/components/party-line/apps-data";
import "./globals.css";

// Space Grotesk (SIL Open Font License 1.1, app/fonts/OFL.txt), self-hosted:
// the build no longer fetches Google Fonts, so it works offline and cannot
// fail on a network hiccup. One variable file covers weights 400-700.
const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin-var.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-space-grotesk",
});

const SITE_URL = "https://press1forai.com";
const TITLE = "Press 1 for AI — AI that's actually fun.";
// Was "...and a security layer that's smarter than your crypto-bro cousin."
// (an unproven security claim). OWNER: restore only with proof.
// The count comes from the app list, so it matches the cards.
const DESCRIPTION = `We make small AI apps: a privacy tool, a prompt-injection training game, and ${countWord(COUNTS.soon)} more on the way. ${APPS.map((a) => a.name).join(", ")}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  // One main URL for search engines (www.press1forai.com also answers).
  alternates: { canonical: "/" },
  // Link previews in chats and social apps.
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Press 1 for AI",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

// Basic company facts for search engines. Only facts already on the site.
const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Press 1 for AI",
  url: SITE_URL,
  logo: `${SITE_URL}/apple-icon`,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The per-request CSP nonce from middleware.ts. Reading a request header
  // also makes every page render per request, which the nonce needs.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" className={spaceGrotesk.variable}>
      <body className={spaceGrotesk.className}>
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
        />
        {children}
        <BackgroundMusic />
        <AudioToggle theme="neon" position="bottom-right" />
        {/* Cloudflare Web Analytics: free, cookieless visit counter (Dr. Kim's yes 02:14Z Dec 30 2026). */}
        <script
          nonce={nonce}
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "cd23f525448b47c4bee3b2b61801a03b"}'
        />
      </body>
    </html>
  );
}
