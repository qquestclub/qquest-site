"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, FolderGit2 } from "lucide-react";
import { motion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import type { ProjectItem } from "@/content/dummy/projects";
import { usePerfProfile } from "@/lib/use-perf-profile";
import { cn } from "@/lib/utils";

function BellCircuitPreview() {
  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden border-b border-border/60 bg-muted/30 px-6"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-accent-tint via-transparent to-transparent opacity-70" />
      <svg
        viewBox="0 0 320 120"
        className="relative h-24 w-full max-w-[280px] text-foreground transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
        fill="none"
      >
        <text
          x="12"
          y="42"
          className="fill-muted-foreground font-mono text-[11px]"
        >
          q[0] |0⟩
        </text>
        <text
          x="12"
          y="88"
          className="fill-muted-foreground font-mono text-[11px]"
        >
          q[1] |0⟩
        </text>
        <line
          x1="72"
          y1="38"
          x2="296"
          y2="38"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <line
          x1="72"
          y1="84"
          x2="296"
          y2="84"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        {/* Hadamard gate */}
        <rect
          x="104"
          y="22"
          width="32"
          height="32"
          rx="6"
          className="fill-card stroke-brand-accent"
          strokeWidth="1.75"
        />
        <text
          x="120"
          y="43"
          textAnchor="middle"
          className="fill-brand-accent font-mono text-sm font-semibold"
        >
          H
        </text>
        {/* CNOT gate */}
        <line
          x1="192"
          y1="38"
          x2="192"
          y2="84"
          className="stroke-brand-accent"
          strokeWidth="1.75"
        />
        <circle cx="192" cy="38" r="5" className="fill-brand-accent" />
        <circle
          cx="192"
          cy="84"
          r="11"
          className="fill-card stroke-brand-accent"
          strokeWidth="1.75"
        />
        <line
          x1="185"
          y1="84"
          x2="199"
          y2="84"
          className="stroke-brand-accent"
          strokeWidth="1.75"
        />
        <line
          x1="192"
          y1="77"
          x2="192"
          y2="91"
          className="stroke-brand-accent"
          strokeWidth="1.75"
        />
        {/* Bell ket */}
        <text
          x="232"
          y="64"
          className="fill-foreground/80 font-mono text-[11px]"
        >
          |Φ+⟩
        </text>
      </svg>
    </div>
  );
}

export function ProjectsList({ projects }: { projects: ProjectItem[] }) {
  const { reducedMotion } = usePerfProfile();

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card/50 px-6 py-16 text-center text-muted-foreground">
        No projects published yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {projects.map((project, index) => (
        <motion.div
          key={project.slug}
          initial={reducedMotion ? false : { opacity: 0.92, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.4,
            delay: reducedMotion ? 0 : Math.min(index * 0.08, 0.24),
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <article
            className={cn(
              "group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 transition-all duration-300",
              "hover:-translate-y-1 hover:border-brand-accent/45 hover:bg-card hover:shadow-lg",
            )}
          >
            <BellCircuitPreview />

            <div className="flex flex-1 flex-col p-6">
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-muted-foreground">
                  {project.year}
                </span>
                <span aria-hidden="true" className="text-border">
                  ·
                </span>
                <span className="rounded-full border border-brand-accent/30 bg-brand-accent-tint px-2.5 py-0.5 font-mono capitalize text-brand-accent">
                  {project.status}
                </span>
                {project.isSample && (
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-amber-700 dark:text-amber-300">
                    Sample
                  </span>
                )}
              </div>

              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                <Link
                  href={`/projects/${project.slug}`}
                  className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {project.title}
                </Link>
              </h2>

              <p className="mt-2.5 max-w-[75ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                {project.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border/80 bg-secondary/60 px-2.5 py-0.5 font-mono text-xs text-secondary-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                <Link
                  href={`/projects/${project.slug}`}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "gap-1.5 border-border/80 hover:border-brand-accent/50 hover:text-brand-accent",
                  )}
                >
                  View project
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>

                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "sm" }),
                      "gap-1.5 text-muted-foreground hover:text-brand-accent",
                    )}
                  >
                    <FolderGit2 className="size-3.5" aria-hidden="true" />
                    Repository
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        </motion.div>
      ))}
    </div>
  );
}
