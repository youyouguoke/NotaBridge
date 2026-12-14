import type { MetadataRoute } from "next";

// Required for output: 'export' — metadata routes must be statically generated.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://notabridge.app/sitemap.xml",
  };
}
