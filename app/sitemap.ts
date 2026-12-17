import type { MetadataRoute } from "next";
import { site } from "@/site/content/site";

const paths = [
  "/",
  "/websiteseprecos",
  "/sistemas",
  "/portfolio",
  "/portfolio-de-videos",
  "/consultoria-ia",
  "/idealizador",
  "/briefing",
  "/briefing-sites",
  "/briefing-sistem",
  "/briefing-idvisual",
  "/briefing-videos",
  "/pacotesatomicos",
  "/politica-de-privacidade",
  "/termos-de-uso",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: new URL(path, site.links.site).toString(),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
