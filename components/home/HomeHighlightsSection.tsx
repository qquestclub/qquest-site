"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import * as React from "react";
import { SectionHeader } from "@/components/home/SectionHeader";
import { SectionWrapper } from "@/components/home/SectionWrapper";
import { HOME_COPY } from "@/content/site";
import { formatEventMetaIST, type HomeEventSummary } from "@/lib/events";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

function getMinuteTimestamp(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function subscribeMinuteClock(listener: () => void) {
  const id = window.setInterval(listener, 60_000);
  return () => window.clearInterval(id);
}

function getServerMinuteTimestamp(): number | null {
  return null;
}

export interface HomeDigestSummary {
  slug: string;
  issue?: number;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  readTime: string | number;
}

interface HighlightItem {
  id: string;
  role: string;
  category: string;
  period: string;
  summary: string;
  tags: string[];
  href: string;
  ctaLabel: string;
  isLive?: boolean;
}

/**
 * Centered timeline milestone cards mirroring 3d-portfolio's ExperienceSection,
 * showcasing Qiskit Fall Fest 2026, Cutting Qubit Digest, and the Kyu QQuest ethos.
 */
export function HomeHighlightsSection({
  latestDigest,
  featuredEvent,
}: {
  latestDigest?: HomeDigestSummary;
  featuredEvent?: HomeEventSummary;
}) {
  const { reducedMotion } = usePerfProfile();
  const clientNowMs = React.useSyncExternalStore(
    subscribeMinuteClock,
    getMinuteTimestamp,
    getServerMinuteTimestamp,
  );
  const eventStartMs = featuredEvent
    ? new Date(featuredEvent.startsAt).getTime()
    : Number.NaN;
  const isEventLive =
    clientNowMs !== null &&
    !Number.isNaN(eventStartMs) &&
    eventStartMs >= clientNowMs;

  const eventTags = featuredEvent?.sessions?.length
    ? [
        ...featuredEvent.sessions.map((session) => session.title),
        featuredEvent.mode,
      ]
    : featuredEvent
      ? [featuredEvent.mode, featuredEvent.location]
      : ["Quantum 101", "Hands-on Qiskit", "IBM Hardware", "Free & Open"];

  const items: HighlightItem[] = [
    {
      id: featuredEvent?.slug ?? "qff-2026",
      role: featuredEvent?.title ?? HOME_COPY.showcase.qff.title,
      category: "FLAGSHIP EVENT",
      period: featuredEvent
        ? formatEventMetaIST(featuredEvent.startsAt, featuredEvent.mode)
        : HOME_COPY.showcase.qff.meta,
      summary: featuredEvent?.summary ?? HOME_COPY.showcase.qff.summary,
      tags: eventTags,
      href: featuredEvent
        ? `/events/${featuredEvent.slug}`
        : HOME_COPY.showcase.qff.ctaHref,
      ctaLabel: HOME_COPY.showcase.qff.ctaLabel,
      isLive: isEventLive,
    },
    {
      id: "cutting-qubit",
      role: latestDigest
        ? `Cutting Qubit #${String(latestDigest.issue ?? 1).padStart(2, "0")}: ${latestDigest.title}`
        : HOME_COPY.showcase.digest.title,
      category: "WEEKLY DIGEST",
      period: HOME_COPY.showcase.digest.meta,
      summary: latestDigest?.summary ?? HOME_COPY.showcase.digest.summary,
      tags: latestDigest?.tags.length
        ? [...latestDigest.tags, "Primary Citations"]
        : ["arXiv Preprints", "Quantum Hardware", "Fact-Checked"],
      href: latestDigest
        ? `/digest/${latestDigest.slug}`
        : HOME_COPY.showcase.digest.fallbackHref,
      ctaLabel: HOME_COPY.showcase.digest.ctaLabel,
    },
    {
      id: "kyu-qquest",
      role: HOME_COPY.showcase.philosophy.title,
      category: "CLUB ETHOS",
      period: HOME_COPY.showcase.philosophy.meta,
      summary: HOME_COPY.showcase.philosophy.summary,
      tags: ["Citations > Claims", "Real Backends", "Student Continuity"],
      href: HOME_COPY.showcase.philosophy.ctaHref,
      ctaLabel: HOME_COPY.showcase.philosophy.ctaLabel,
    },
  ];

  return (
    <SectionWrapper
      id="highlights"
      className="mx-auto min-h-[115vh] w-full max-w-4xl px-4 py-24 md:py-36"
    >
      <SectionHeader
        id="highlights"
        title="Club Highlights"
        desc="Events, fact-checked weekly digests, and why curiosity drives QQuest."
        className="static mb-16 md:mb-24"
      />

      <div className="relative space-y-8">
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-1/2 hidden w-px -translate-x-1/2 bg-border md:block"
        />

        {items.map((item, idx) => (
          <div key={item.id} className="relative">
            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
              whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.45, delay: idx * 0.1, ease: "easeOut" }
              }
            >
              <div
                className={cn(
                  "cursor-can-hover rounded-2xl border border-border/80 bg-card/85 p-6 shadow-xs backdrop-blur-sm transition-colors hover:border-foreground/30",
                )}
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">
                        {item.category}
                      </span>
                      {item.isLive && (
                        <span className="relative inline-flex size-2">
                          <span
                            aria-hidden="true"
                            className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping"
                          />
                          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                      {item.role}
                    </h3>
                  </div>

                  <span className="inline-flex w-fit shrink-0 items-center rounded-md border border-border bg-secondary/70 px-2.5 py-1 font-mono text-xs text-muted-foreground">
                    {item.period}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {item.summary}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-border bg-background/70 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {item.ctaLabel}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
