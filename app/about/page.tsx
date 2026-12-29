import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { ABOUT_PAGE } from "@/content/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description: ABOUT_PAGE.description,
  path: "/about",
});

export default function AboutPage() {
  return (
    <LayoutContainer width="prose" className="py-10 sm:py-14">
      <article className="space-y-10">
        <header className="space-y-4 border-b border-border/60 pb-8">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-brand-accent" aria-hidden="true" />
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-brand-accent">
              About
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {ABOUT_PAGE.title}
          </h1>

          <p className="max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            {ABOUT_PAGE.intro}
          </p>
        </header>

        <section aria-labelledby="kyu-qquest-heading" className="space-y-4">
          <h2
            id="kyu-qquest-heading"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            {ABOUT_PAGE.kyuSection.heading}
          </h2>

          <p className="max-w-[75ch] text-base leading-relaxed text-muted-foreground">
            <em className="italic text-foreground">
              {ABOUT_PAGE.kyuSection.emphasizedWord}
            </em>
            {ABOUT_PAGE.kyuSection.explanationAfterEmphasis}
          </p>

          <blockquote className="rounded-r-lg border-l-2 border-brand-accent bg-muted/40 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            <strong className="font-semibold text-foreground">
              {ABOUT_PAGE.kyuSection.placeholderTitle}
            </strong>{" "}
            {ABOUT_PAGE.kyuSection.placeholderBeforeCode}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              {ABOUT_PAGE.kyuSection.placeholderCode}
            </code>
            {ABOUT_PAGE.kyuSection.placeholderAfterCode}
          </blockquote>
        </section>

        <section aria-labelledby="what-we-do-heading" className="space-y-4">
          <h2
            id="what-we-do-heading"
            className="text-2xl font-semibold tracking-tight text-foreground"
          >
            {ABOUT_PAGE.whatWeDoSection.heading}
          </h2>

          <ul className="space-y-3">
            {ABOUT_PAGE.whatWeDoSection.items.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-card/60 px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent/45 hover:bg-card hover:shadow-sm"
                >
                  <p className="max-w-[65ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                    <strong className="font-semibold text-foreground transition-colors group-hover:text-brand-accent">
                      {item.label}
                    </strong>{" "}
                    — {item.text}
                  </p>
                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand-accent"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </LayoutContainer>
  );
}
