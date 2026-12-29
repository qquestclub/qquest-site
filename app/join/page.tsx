import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { buttonVariants } from "@/components/ui/button";
import { JOIN_PAGE, SITE } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "Join",
  description: JOIN_PAGE.description,
  path: "/join",
});

export default function JoinPage() {
  return (
    <LayoutContainer width="prose" className="py-10 sm:py-14">
      <article className="space-y-8">
        <header className="space-y-4 border-b border-border/60 pb-8">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-brand-accent" aria-hidden="true" />
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-brand-accent">
              Membership
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {JOIN_PAGE.title}
          </h1>

          <p className="max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            {JOIN_PAGE.intro}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={JOIN_PAGE.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "gap-2 bg-brand-accent px-5 text-brand-accent-foreground hover:bg-brand-accent-hover",
              )}
            >
              {JOIN_PAGE.ctaLabel}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${SITE.email}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "gap-2 px-5 hover:border-brand-accent/50 hover:text-brand-accent",
              )}
            >
              <Mail className="size-4" aria-hidden="true" />
              Email {SITE.email}
            </a>
          </div>
        </header>

        <blockquote className="rounded-r-lg border-l-2 border-brand-accent bg-muted/40 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
          <strong className="font-semibold text-foreground">
            {JOIN_PAGE.placeholderTitle}
          </strong>{" "}
          {JOIN_PAGE.placeholderBeforeCode}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            {JOIN_PAGE.placeholderCode}
          </code>
          {JOIN_PAGE.placeholderAfterCode}
        </blockquote>

        <p className="max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {JOIN_PAGE.closing}
        </p>

        <section
          aria-labelledby="ways-to-start-heading"
          className="border-t border-border/60 pt-8"
        >
          <h2
            id="ways-to-start-heading"
            className="mb-4 text-xl font-semibold tracking-tight text-foreground"
          >
            Ways to get started
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              href="/digest"
              className="group rounded-xl border border-border/70 bg-card/60 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent/45 hover:bg-card"
            >
              <p className="font-semibold text-foreground group-hover:text-brand-accent">
                Write for Digest
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Explain a quantum paper or hardware milestone with primary
                sources.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-accent">
                Read issues
                <ArrowRight className="size-3" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/projects"
              className="group rounded-xl border border-border/70 bg-card/60 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent/45 hover:bg-card"
            >
              <p className="font-semibold text-foreground group-hover:text-brand-accent">
                Build a Project
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Ship Qiskit circuits, visualizers, and open-source tools.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-accent">
                Browse projects
                <ArrowRight className="size-3" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/events"
              className="group rounded-xl border border-border/70 bg-card/60 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent/45 hover:bg-card"
            >
              <p className="font-semibold text-foreground group-hover:text-brand-accent">
                Run an Event
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Help organize talks, study jams, and Qiskit Fall Fest 2026.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-accent">
                View events
                <ArrowRight className="size-3" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>
      </article>
    </LayoutContainer>
  );
}
