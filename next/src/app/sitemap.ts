import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { absolute } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/"), changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({
      url: absolute(`/projects/${p.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
