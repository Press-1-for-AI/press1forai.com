import { NextResponse, type NextRequest } from "next/server";
import { PRIVACY_COMPLETE } from "./app/privacy/facts";

// Content Security Policy with a fresh nonce on every page request.
// Next.js reads the nonce from the request's CSP header and puts it on every
// script it renders (its own bootstrap scripts included), so the policy no
// longer needs 'unsafe-inline' for scripts: an injected <script> without the
// nonce is refused. 'strict-dynamic' lets those trusted scripts load the
// site's other chunks. Because a nonce must be new per request, pages are
// rendered per request (app/layout.tsx reads the header), not prebuilt.
//
// style-src keeps 'unsafe-inline': every component uses React style={{...}}
// attributes, which a nonce cannot cover. Fonts are served by next/font from
// this site, so no font service is allowed. Dev mode needs 'unsafe-eval'.
export function middleware(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV !== "production";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "connect-src 'self' https://formspree.io https://cloudflareinsights.com",
    "form-action 'self' https://formspree.io",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  // Unpublished privacy page: answer with the site's own 404 page, rendered on
  // the server like any unknown address. (notFound() inside the page also
  // answers 404, but Next.js sends it as an empty error shell that only shows
  // the "wrong number" page once JavaScript runs.) The page's own notFound()
  // stays as a second guard.
  const unpublished = !PRIVACY_COMPLETE && request.nextUrl.pathname.replace(/\/+$/, "") === "/privacy";
  const response = unpublished
    ? NextResponse.rewrite(new URL("/_privacy-unpublished", request.url), { request: { headers: requestHeaders } })
    : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Pages and generated images; not the hashed static files.
      source: "/((?!_next/static|_next/image|favicon.ico|.*\\.mp3$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
