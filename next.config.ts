import type { NextConfig } from "next";

// Defense-in-depth response headers. Each header limits a class of attack
// that doesn't currently apply to this static marketing site, but cheaply
// keeps the door closed if a future change ever opens one.
const SECURITY_HEADERS = [
  // Force HTTPS for a year on every browser that's hit the site once.
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  // Block the site from being framed anywhere — kills clickjacking
  // (someone iframing the site over a credential prompt to phish).
  { key: "X-Frame-Options", value: "DENY" },
  // Stop browsers from MIME-sniffing responses (nosniff is required for
  // strict CSP behaviour anyway).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Don't leak full URLs to third-party origins on outbound clicks.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site doesn't use these device APIs — explicitly turn them off so
  // that any future iframe / dependency can't request them either.
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()",
  },
  // Content-Security-Policy is set per request in middleware.ts (it carries a
  // fresh nonce, so it cannot be a fixed header here).
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The nonce CSP (middleware.ts) makes every page render per request. For a
  // page rendered per request, Next.js 15.2+ streams the <title>, description,
  // canonical and Open Graph tags into <body> for every visitor except a fixed
  // list of bots ("streaming metadata"). Googlebot is not on that list (Next.js
  // treats it as a bot that runs JavaScript). Tested Dec 27 on the build
  // before this setting: for a desktop Chrome user agent, Googlebot/2.1 and
  // Lighthouse's mobile Chrome user agent, the tags were in <body> of the first
  // HTML, and in Chrome they were still in <body> after the page had loaded
  // and run its JavaScript. main (prebuilt) has them in <head>. This setting
  // matches every user agent, so every visitor gets them in <head> again.
  // Our metadata is static (no generateMetadata), so no response waits on it
  // (local median time to first byte 8.8 ms before, 8.6 ms after).
  // If a page ever adds generateMetadata, every request for that page will
  // wait for it before any HTML is sent: keep it fast, or narrow this pattern.
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots
  // ("Disabling"). The smoke test checks the tags are in <head>.
  htmlLimitedBots: /.*/,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
};

export default nextConfig;
