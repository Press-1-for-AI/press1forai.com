// Server-only: these values must never reach the browser's JavaScript while
// the page is unpublished. Importing this file from a "use client" component
// fails the build; client components get a plain boolean prop instead.
import "server-only";

// Facts for the privacy page that only the owner can give. While any is
// empty, /privacy is not published: it answers 404, the footer and the form
// note do not link to it, and sitemap.ts leaves it out. OWNER: fill all four
// and the page, its links and its sitemap entry all appear together, with no
// other change. The smoke test checks that these agree.
export const PRIVACY_FACTS = {
  updated: "", // the date you approve the page, e.g. "January 5, 2027"
  legalName: "", // the business's legal name
  email: "", // an address for privacy requests
  retention: "", // how long messages are kept, e.g. "12 months"
};

export const PRIVACY_COMPLETE = Object.values(PRIVACY_FACTS).every((v) => v.trim() !== "");
