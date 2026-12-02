import type { MetadataRoute } from "next";

// Sajten är inte publik än: be alla sökmotorer att hålla sig borta. Ändra vid lansering.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
