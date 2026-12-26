import type { MouseEvent } from "react";

// In-page jump for real links (<a href="#id">). Without JavaScript the
// browser follows the href. With it: smooth scroll (unless the visitor asked
// for reduced motion) and keyboard focus moves to the target section.
export function jumpTo(e: MouseEvent<HTMLAnchorElement>, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  el.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}
