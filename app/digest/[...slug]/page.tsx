import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, User } from "lucide-react";
import { MDXContent } from "@content-collections/mdx/react";
import { allDigests } from "content-collections";
import { JsonLd } from "@/components/common/JsonLd";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { DigestToc } from "@/components/digest/DigestToc";
import { ReadingProgress } from "@/components/digest/ReadingProgress";
import { resolveMember } from "@/content/dummy/team";
import { SITE } from "@/content/site";
import { buildPageMetadata, getBaseUrl, toAbsoluteUrl } from "@/lib/seo";

const utcLongDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatLongDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return utcLongDateFormatter.format(parsed);
}

function formatReadTime(readTime: string | number): string {
  return typeof readTime === "number" ? `${readTime} min read` : readTime;
}

export function generateStaticParams() {
  return allDigests
    .filter((d) => !d.draft)
    .map((d) => ({ slug: d.slug.split("/") }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const slug = (await params).slug.join("/");
  const digest = allDigests.find((d) => d.slug === slug && !d.draft);
  if (!digest) notFound();

  const resolvedAuthors = digest.authors.map((a) => resolveMember(a).name);

  return buildPageMetadata({
    title: digest.title,
    description: digest.summary,
    path: `/digest/${digest.slug}`,
    type: "article",
    publishedTime: `${digest.date}T00:00:00Z`,
    tags: [...digest.tags],
    keywords: [...digest.tags, "Cutting Qubit", "Quantum Computing"],
    authors: resolvedAuthors,
    image: digest.cover ? { url: digest.cover, alt: digest.title } : undefined,
  });
}

async function DigestDetailsPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const slug = (await params).slug.join("/");
  const digest = allDigests.find((d) => d.slug === slug && !d.draft);
  if (!digest) notFound();

  const resolvedAuthors = digest.authors.map((authorSlug) =>
    resolveMember(authorSlug),
  );
  const readTimeLabel = formatReadTime(digest.readTime);
  const articleUrl = toAbsoluteUrl(`/digest/${digest.slug}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: digest.title,
        description: digest.summary,
        datePublished: `${digest.date}T00:00:00Z`,
        dateModified: `${digest.date}T00:00:00Z`,
        url: articleUrl,
        mainEntityOfPage: articleUrl,
        image: [toAbsoluteUrl(digest.cover ?? SITE.ogImage.url)],
        keywords: digest.tags.join(", "),
        author: resolvedAuthors.map((author) => ({
          "@type": "Person",
          name: author.name,
        })),
        publisher: {
          "@type": "Organization",
          name: SITE.name,
          url: getBaseUrl(),
          logo: {
            "@type": "ImageObject",
            url: toAbsoluteUrl(SITE.logoPath),
          },
        },
        isPartOf: {
          "@type": "Blog",
          name: "Cutting Qubit",
          url: toAbsoluteUrl("/digest"),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: toAbsoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Digest",
            item: toAbsoluteUrl("/digest"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: digest.title,
            item: articleUrl,
          },
        ],
      },
    ],
  };

  const hasToc = digest.toc.length > 0;
  const mainContent = (
    <>
      <Link
        href="/digest"
        className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-brand-accent"
      >
        <ArrowLeft
          className="size-4 transition-transform group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        All digests
      </Link>

      <header className="mt-6 mb-8 border-b border-border/70 pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {digest.issue && (
            <span className="rounded-full border border-brand-accent/30 bg-brand-accent-tint px-2.5 py-0.5 font-mono text-xs font-medium text-brand-accent">
              Issue {digest.issue}
            </span>
          )}
          {digest.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border/80 bg-secondary/60 px-2.5 py-0.5 font-mono text-xs text-secondary-foreground"
            >
              {tag}
            </span>
          ))}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {digest.title}
        </h1>

        <p className="mt-4 max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {digest.summary}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center gap-1.5">
            <User className="size-3.5 text-brand-accent" aria-hidden="true" />
            <span>By</span>
            {resolvedAuthors.map((author, idx) => (
              <span key={author.slug}>
                {idx > 0 && ", "}
                {author.member ? (
                  <Link
                    href={`/team#${author.slug}`}
                    className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-brand-accent hover:decoration-brand-accent"
                  >
                    {author.name}
                  </Link>
                ) : (
                  <span className="font-medium text-foreground">
                    {author.name}
                  </span>
                )}
              </span>
            ))}
          </div>

          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            <time dateTime={digest.date}>{formatLongDate(digest.date)}</time>
          </span>

          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" />
            {readTimeLabel}
          </span>
        </div>

        {digest.cover && (
          <div className="mt-6 overflow-hidden rounded-xl border border-border/60">
            <Image
              src={digest.cover}
              alt={digest.title}
              width={1200}
              height={630}
              className="h-auto w-full object-cover"
              priority
            />
          </div>
        )}
      </header>

      {hasToc && (
        <div className="mb-10 lg:hidden">
          <DigestToc items={digest.toc} variant="inline" />
        </div>
      )}

      <article className="prose prose-neutral dark:prose-invert max-w-[75ch] prose-headings:scroll-mt-24 prose-headings:tracking-tight prose-a:text-brand-accent prose-a:underline-offset-4">
        {digest.mdx ? (
          <MDXContent code={digest.mdx} />
        ) : (
          <div dangerouslySetInnerHTML={{ __html: digest.html ?? "" }} />
        )}
      </article>

      <footer className="mt-12 border-t border-border/70 pt-6">
        <h2 className="text-lg font-semibold text-foreground">Sources</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {digest.sources.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-baseline gap-1 text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-brand-accent hover:decoration-brand-accent"
              >
                <span>{s.title}</span>
                <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <Link
            href="/digest"
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-brand-accent"
          >
            <ArrowLeft
              className="size-4 transition-transform group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Back to all digests
          </Link>
        </div>
      </footer>
    </>
  );

  return (
    <>
      <JsonLd data={structuredData} />
      <ReadingProgress />

      <LayoutContainer
        width={hasToc ? "default" : "prose"}
        className="py-10 sm:py-14"
      >
        {hasToc ? (
          <div className="lg:grid lg:grid-cols-[minmax(0,75ch)_17rem] lg:items-start lg:justify-between lg:gap-10 xl:gap-12">
            <div className="min-w-0">{mainContent}</div>
            <aside
              aria-label="Table of contents"
              className="hidden lg:sticky lg:top-24 lg:block"
            >
              <DigestToc items={digest.toc} variant="sidebar" />
            </aside>
          </div>
        ) : (
          mainContent
        )}
      </LayoutContainer>
    </>
  );
}

export const instant = false;
export default DigestDetailsPage;
