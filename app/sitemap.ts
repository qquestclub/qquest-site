import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { allDigests } from "content-collections";
import { events } from "@/content/dummy/event";
import { projects } from "@/content/dummy/projects";
import { toAbsoluteUrl } from "@/lib/seo";

/**
 * Generates the XML sitemap dynamically from published digests, real events,
 * real projects, and core static routes while excluding draft and sample items.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("days");

  const now = new Date();
  const publishedDigests = allDigests
    .filter((d) => !d.draft)
    .sort((a, b) => b.date.localeCompare(a.date));

  const latestDigestLastModified =
    publishedDigests.length > 0
      ? new Date(`${publishedDigests[0].date}T00:00:00Z`)
      : now;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: toAbsoluteUrl("/"),
      lastModified: latestDigestLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: toAbsoluteUrl("/digest"),
      lastModified: latestDigestLastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: toAbsoluteUrl("/events"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: toAbsoluteUrl("/projects"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: toAbsoluteUrl("/team"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: toAbsoluteUrl("/about"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: toAbsoluteUrl("/join"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const digestRoutes: MetadataRoute.Sitemap = publishedDigests.map((digest) => {
    const parsedDate = new Date(`${digest.date}T00:00:00Z`);
    const lastModified = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;
    return {
      url: toAbsoluteUrl(`/digest/${digest.slug}`),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
      ...(digest.cover ? { images: [toAbsoluteUrl(digest.cover)] } : {}),
    };
  });

  const eventRoutes: MetadataRoute.Sitemap = events
    .filter((event) => !event.isSample)
    .map((event) => {
      const parsedDate = new Date(event.startsAt);
      const lastModified = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;
      return {
        url: toAbsoluteUrl(`/events/${event.slug}`),
        lastModified,
        changeFrequency: "monthly",
        priority: 0.8,
      };
    });

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter((project) => !project.isSample)
    .map((project) => ({
      url: toAbsoluteUrl(`/projects/${project.slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [
    ...staticRoutes,
    ...digestRoutes,
    ...eventRoutes,
    ...projectRoutes,
  ];
}
