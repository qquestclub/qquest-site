"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CalendarDays, Clock } from "lucide-react";
import { motion } from "motion/react";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

export interface DigestListItem {
  slug: string;
  title: string;
  issue?: number;
  date: string;
  readTimeLabel: string;
  summary: string;
  tags: string[];
  cover?: string;
  featured: boolean;
  authors: string[];
}

const utcDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatDigestDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return utcDateFormatter.format(parsed);
}

export function DigestListClient({
  digests,
  query,
}: {
  digests: DigestListItem[];
  query: string;
}) {
  const { reducedMotion } = usePerfProfile();

  if (digests.length === 0) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card/50 px-6 py-16 text-center">
        <p className="text-base text-muted-foreground">
          {query
            ? `No digest issues matched “${query}”.`
            : "No digest issues published yet. Check back soon."}
        </p>
        {query && (
          <Link
            href="/digest"
            className="mt-4 inline-flex items-center rounded-md border border-border px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-brand-accent/50 hover:text-brand-accent"
          >
            Clear search
          </Link>
        )}
      </div>
    );
  }

  const featured = digests.find((d) => d.featured) ?? digests[0];
  const rest = digests.filter((d) => d.slug !== featured.slug);

  return (
    <div className="space-y-12">
      {/* Featured issue */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0.94, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <Link
          href={`/digest/${featured.slug}`}
          className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <article className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/70 p-6 sm:p-8 md:p-10 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-accent/45 hover:shadow-lg">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-36 w-36 rounded-bl-full bg-gradient-to-bl from-brand-accent-tint to-transparent"
            />

            {featured.cover && (
              <div className="relative mb-6 aspect-[21/9] w-full overflow-hidden rounded-xl border border-border/50">
                <Image
                  src={featured.cover}
                  alt=""
                  width={1200}
                  height={514}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  priority
                />
              </div>
            )}

            <div className="relative">
              <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm text-muted-foreground">
                <span className="inline-flex items-center rounded-full border border-brand-accent/30 bg-brand-accent-tint px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-brand-accent">
                  {featured.issue ? `Issue #${featured.issue}` : "Featured"}
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  <time dateTime={featured.date}>
                    {formatDigestDate(featured.date)}
                  </time>
                </span>
                <span aria-hidden="true" className="text-border">
                  ·
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {featured.readTimeLabel}
                </span>
              </div>

              <h2 className="max-w-[42ch] text-2xl font-semibold tracking-tight text-foreground transition-colors duration-200 group-hover:text-brand-accent sm:text-3xl">
                {featured.title}
              </h2>

              <p className="mt-3 max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
                {featured.summary}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {featured.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border/80 bg-secondary/60 px-3 py-0.5 font-mono text-xs text-secondary-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors group-hover:text-brand-accent">
                  Read issue
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </article>
        </Link>
      </motion.div>

      {/* Remaining issues */}
      {rest.length > 0 && (
        <>
          <div
            aria-hidden="true"
            className="h-px bg-gradient-to-r from-transparent via-border to-transparent"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {rest.map((digest, index) => (
              <motion.div
                key={digest.slug}
                initial={reducedMotion ? false : { opacity: 0.92, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.4,
                  delay: reducedMotion ? 0 : Math.min(index * 0.06, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href={`/digest/${digest.slug}`}
                  className={cn(
                    "group flex h-full flex-col rounded-xl border border-border/70 bg-card/50 p-6 transition-all duration-300",
                    "hover:-translate-y-0.5 hover:border-brand-accent/45 hover:bg-card hover:shadow-md",
                    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                  )}
                >
                  {digest.cover && (
                    <div className="mb-4 aspect-[16/9] w-full overflow-hidden rounded-lg border border-border/50">
                      <Image
                        src={digest.cover}
                        alt=""
                        width={800}
                        height={450}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}

                  <div className="mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                    {digest.issue && (
                      <span className="font-mono font-medium text-brand-accent">
                        #{digest.issue}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <CalendarDays className="size-3" aria-hidden="true" />
                      <time dateTime={digest.date}>
                        {formatDigestDate(digest.date)}
                      </time>
                    </span>
                    <span aria-hidden="true" className="text-border">
                      ·
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" aria-hidden="true" />
                      {digest.readTimeLabel}
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-brand-accent sm:text-xl">
                    {digest.title}
                  </h2>

                  <p className="mt-2 line-clamp-3 max-w-[75ch] text-sm leading-relaxed text-muted-foreground">
                    {digest.summary}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <div className="flex flex-wrap gap-1.5">
                      {digest.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border/70 bg-secondary/50 px-2.5 py-0.5 font-mono text-[11px] text-secondary-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-accent"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
