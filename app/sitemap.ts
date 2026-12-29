import type { MetadataRoute } from "next";
import { PRIVACY_COMPLETE } from "./privacy/facts";

// Served at /sitemap.xml. The site is one page today; add new pages here.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://press1forai.com/", changeFrequency: "monthly", priority: 1 },
    // /privacy is listed once its owner facts are filled (app/privacy/facts.ts).
    ...(PRIVACY_COMPLETE
      ? [{ url: "https://press1forai.com/privacy", changeFrequency: "yearly" as const, priority: 0.3 }]
      : []),
  ];
}
