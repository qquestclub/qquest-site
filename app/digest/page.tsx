import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Rss, Search } from "lucide-react";
import { allDigests } from "content-collections";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import {
  DigestListClient,
  type DigestListItem,
} from "@/components/digest/DigestListClient";
import { buttonVariants } from "@/components/ui/button";
import { resolveMember } from "@/content/dummy/team";
import { buildPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "Digest",
  description:
    "Cutting Qubit — QQuest's weekly source-cited digest on quantum hardware, research preprints, and India's quantum ecosystem.",
  path: "/digest",
  keywords: ["Cutting Qubit", "Quantum Digest", "arXiv", "Quantum Hardware"],
});

function formatReadTime(readTime: string | number): string {
  return typeof readTime === "number" ? `${readTime} min read` : readTime;
}

async function DigestSearchAndResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawQ = Array.isArray(params.q) ? (params.q[0] ?? "") : (params.q ?? "");
  const query = rawQ.trim().toLowerCase();

  const digests: DigestListItem[] = allDigests
    .filter((d) => !d.draft)
    .filter((d) =>
      [d.title, d.summary, ...d.tags].join(" ").toLowerCase().includes(query),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((d) => ({
      slug: d.slug,
      title: d.title,
      issue: d.issue,
      date: d.date,
      readTimeLabel: formatReadTime(d.readTime),
      summary: d.summary,
      tags: [...d.tags],
      cover: d.cover,
      featured: d.featured,
      authors: d.authors.map((slug) => resolveMember(slug).name),
    }));

  return (
    <>
      <form
        action="/digest"
        method="get"
        role="search"
        className="mb-10 flex flex-col gap-2.5 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            defaultValue={rawQ}
            placeholder="Search digests by topic, tag, or title..."
            aria-label="Search digests"
            className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "cursor-pointer px-5",
            )}
          >
            Search
          </button>
          {rawQ.trim().length > 0 && (
            <Link
              href="/digest"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "px-4",
              )}
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      <DigestListClient digests={digests} query={rawQ.trim()} />
    </>
  );
}

function DigestResultsFallback() {
  return (
    <div aria-busy="true" aria-label="Loading digest issues" className="space-y-8">
      <div className="h-10 w-full rounded-lg border border-border/60 bg-muted/40" />
      <div className="h-56 w-full rounded-2xl border border-border/60 bg-muted/30" />
    </div>
  );
}

function DigestPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    <LayoutContainer className="py-10 sm:py-14">
      <header className="mb-10 flex flex-col justify-between gap-6 border-b border-border/60 pb-8 md:flex-row md:items-end">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-brand-accent" aria-hidden="true" />
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-brand-accent">
              Cutting Qubit
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Digest
          </h1>
          <p className="max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Short, source-cited explainers on quantum computing hardware,
            research preprints, and India&apos;s quantum ecosystem.
          </p>
        </div>

        <Link
          href="/feed.xml"
          className={cn(
            buttonVariants({ variant: "outline", size: "default" }),
            "w-fit shrink-0 gap-2 border-border/80 hover:border-brand-accent/50 hover:text-brand-accent",
          )}
        >
          <Rss className="size-4 text-brand-accent" aria-hidden="true" />
          Subscribe with RSS
        </Link>
      </header>

      <Suspense fallback={<DigestResultsFallback />}>
        <DigestSearchAndResults searchParams={searchParams} />
      </Suspense>
    </LayoutContainer>
  );
}

export const instant = false;
export default DigestPage;
