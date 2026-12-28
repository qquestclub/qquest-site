import { allDigests } from "content-collections";
import type { Metadata } from "next";
import { HomeClient } from "@/components/home/HomeClient";
import type { HomeDigestSummary } from "@/components/home/HomeHighlightsSection";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE.name} — ${SITE.tagline}`,
  },
  description: SITE.description,
};

export default function HomePage() {
  const digests = allDigests
    .filter((d) => !d.draft)
    .sort((a, b) => b.date.localeCompare(a.date));

  const latestRaw = digests[0];
  const latestDigest: HomeDigestSummary | undefined = latestRaw
    ? {
        slug: latestRaw.slug,
        issue: latestRaw.issue,
        title: latestRaw.title,
        date: latestRaw.date,
        summary: latestRaw.summary,
        tags: latestRaw.tags,
        readTime: latestRaw.readTime,
      }
    : undefined;

  return <HomeClient latestDigest={latestDigest} />;
}
