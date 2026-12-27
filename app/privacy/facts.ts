// Server-only: these values must never reach the browser's JavaScript while
// the page is unpublished. Importing this file from a "use client" component
// fails the build; client components get a plain boolean prop instead.
import "server-only";

// Facts for the privacy page that only the owner can give. While any is
// empty, or the page is not approved below, /privacy is not published: it
// answers 404, the footer and the form note do not link to it, and
// sitemap.ts leaves it out. OWNER: fill all four, read the whole page, and set
// PRIVACY_OWNER_APPROVED to true; the page, its links and its sitemap entry
// then appear together, with no other change. The smoke test checks that
// these agree.
export const PRIVACY_FACTS = {
  updated: "", // the date you approve the page, e.g. "January 5, 2027"
  legalName: "", // the business's legal name
  email: "", // an address for privacy requests
  retention: "", // how long messages are kept, e.g. "12 months"
};

// The page also makes promises that are the owner's to make, not facts the
// code can check: messages are used only to reply; not shared apart from
// Formspree, which delivers them; not sold and not used to train AI; deleted
// on request (and after the retention period); no cookies, no analytics.
// OWNER: true only after reading app/privacy/page.tsx and agreeing to every
// sentence (change or remove any that is not true first).
export const PRIVACY_OWNER_APPROVED = false;

export const PRIVACY_COMPLETE =
  PRIVACY_OWNER_APPROVED && Object.values(PRIVACY_FACTS).every((v) => v.trim() !== "");
