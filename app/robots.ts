import type { MetadataRoute } from "next";

// Served at /robots.txt. Lets search engines in and points them at the sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://press1forai.com/sitemap.xml",
  };
}
