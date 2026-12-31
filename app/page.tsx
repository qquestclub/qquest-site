import { allDigests } from "content-collections";
import type { Metadata } from "next";
import { JsonLd } from "@/components/common/JsonLd";
import { HomeClient } from "@/components/home/HomeClient";
import type { HomeDigestSummary } from "@/components/home/HomeHighlightsSection";
import { SITE } from "@/content/site";
import { getFeaturedEventSummary } from "@/lib/events";
import { getFeaturedProjectSummary } from "@/lib/projects";
import { buildPageMetadata, getBaseUrl, toAbsoluteUrl } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  absoluteTitle: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  path: "/",
  keywords: [...SITE.keywords],
});

export default function HomePage() {
  const baseUrl = getBaseUrl();
  const digests = allDigests
    .filter((d) => !d.draft)
    .toSorted((a, b) => b.date.localeCompare(a.date));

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
  const featuredEvent = getFeaturedEventSummary();
  const featuredProject = getFeaturedProjectSummary();

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: SITE.name,
        url: baseUrl,
        logo: toAbsoluteUrl(SITE.logoPath),
        email: SITE.email,
        description: SITE.description,
        sameAs: [SITE.githubUrl],
        parentOrganization: {
          "@type": "CollegeOrUniversity",
          name: "MIT Art, Design and Technology University, Pune",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: SITE.name,
        description: SITE.description,
        inLanguage: "en-IN",
        publisher: { "@id": `${baseUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${baseUrl}/digest?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <HomeClient
        latestDigest={latestDigest}
        featuredEvent={featuredEvent}
        featuredProject={featuredProject}
      />
    </>
  );
}
