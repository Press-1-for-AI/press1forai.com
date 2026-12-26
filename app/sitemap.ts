import type { MetadataRoute } from "next";

// Served at /sitemap.xml. The site is one page today; add new pages here.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://press1forai.com/", changeFrequency: "monthly", priority: 1 },
    // /privacy goes back here once its [brackets] are filled and it is set
    // to index: true (see app/privacy/page.tsx).
  ];
}
