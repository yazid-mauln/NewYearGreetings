import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://yazid-mauln.github.io/NewYearGreetings/",
      lastModified: new Date("2026-12-31"),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://yazid-mauln.github.io/NewYearGreetings/v2/",
      lastModified: new Date("2026-12-31"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}
