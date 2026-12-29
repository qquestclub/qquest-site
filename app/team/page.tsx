import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, GraduationCap } from "lucide-react";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { buttonVariants } from "@/components/ui/button";
import { teamMembers } from "@/content/dummy/team";
import { buildPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "Team",
  description:
    "Meet the students behind QQuest, the quantum computing club at MIT-ADT University, Pune.",
  path: "/team",
});

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function TeamPage() {
  return (
    <LayoutContainer className="py-10 sm:py-14">
      <header className="mb-10 space-y-3 border-b border-border/60 pb-8">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-brand-accent" aria-hidden="true" />
          <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-brand-accent">
            People
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Team
        </h1>
        <p className="max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          The student researchers, builders, and writers running QQuest at
          MIT-ADT University, Pune.
        </p>
      </header>

      <section aria-labelledby="current-members-heading">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            id="current-members-heading"
            className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            Current members
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            {teamMembers.length}{" "}
            {teamMembers.length === 1 ? "member" : "members"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {teamMembers.map((member) => (
            <article
              key={member.slug}
              id={member.slug}
              className={cn(
                "scroll-mt-24 flex flex-col rounded-2xl border border-border/70 bg-card/60 p-6 transition-all duration-200",
                "hover:-translate-y-0.5 hover:border-brand-accent/45 hover:bg-card hover:shadow-md",
                "target:border-brand-accent target:ring-2 target:ring-brand-accent/30",
              )}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand-accent/30 bg-brand-accent-tint font-mono text-sm font-semibold text-brand-accent"
                >
                  {getInitials(member.name)}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-secondary/60 px-2.5 py-0.5 font-mono text-secondary-foreground">
                    <GraduationCap className="size-3" aria-hidden="true" />
                    Batch {member.batch}
                  </span>
                  {member.isSample && (
                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-amber-700 dark:text-amber-300">
                      Sample
                    </span>
                  )}
                </div>
              </div>

              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {member.name}
              </h3>
              <p className="mt-1 font-mono text-xs text-brand-accent">
                {member.role}
              </p>

              <p className="mt-3 max-w-[75ch] text-sm leading-relaxed text-muted-foreground">
                {member.bio}
              </p>

              {(member.github || member.linkedin) && (
                <div className="mt-auto flex flex-wrap gap-3 pt-5 text-xs font-medium">
                  {member.github && (
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-brand-accent hover:decoration-brand-accent"
                    >
                      GitHub
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  )}
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-brand-accent hover:decoration-brand-accent"
                    >
                      LinkedIn
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <aside className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border/70 bg-card/50 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Want to build with us?
          </h2>
          <p className="mt-1 max-w-[65ch] text-sm text-muted-foreground">
            Write for the digest, contribute to a Qiskit project, or help run an
            event on campus.
          </p>
        </div>

        <Link
          href="/join"
          className={cn(
            buttonVariants({ variant: "default", size: "default" }),
            "shrink-0 gap-1.5 bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover",
          )}
        >
          Join QQuest
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </aside>
    </LayoutContainer>
  );
}
