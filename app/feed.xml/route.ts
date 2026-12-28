import { cacheLife } from "next/cache";
import { allDigests } from "content-collections";
import { SITE } from "@/content/site";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

async function buildDigestRssXml(): Promise<string> {
  "use cache";
  cacheLife("hours");

  const baseUrl = SITE.url.replace(/\/+$/, "");
  const digests = allDigests
    .filter((d) => !d.draft)
    .sort((a, b) => b.date.localeCompare(a.date));

  const lastBuildDate =
    digests.length > 0
      ? new Date(`${digests[0].date}T00:00:00Z`).toUTCString()
      : new Date("2026-01-01T00:00:00Z").toUTCString();

  const itemsXml = digests
    .map((digest) => {
      const link = `${baseUrl}/digest/${digest.slug}`;
      const pubDate = new Date(`${digest.date}T00:00:00Z`).toUTCString();
      const categoriesXml = digest.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join("\n");

      return [
        "    <item>",
        `      <title>${escapeXml(digest.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(digest.summary)}</description>`,
        categoriesXml,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(`${SITE.name} Digest — Cutting Qubit`)}</title>`,
    `    <link>${escapeXml(`${baseUrl}/digest`)}</link>`,
    `    <description>${escapeXml(SITE.description)}</description>`,
    "    <language>en-in</language>",
    `    <atom:link href="${escapeXml(`${baseUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    `    <lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

export async function GET() {
  const xml = await buildDigestRssXml();

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
