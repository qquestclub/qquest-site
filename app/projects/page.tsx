import type { Metadata } from "next";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { ProjectsList } from "@/components/projects/ProjectsList";
import { getSortedProjects } from "@/lib/projects";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects",
  description:
    "Open-source quantum computing projects built with Qiskit by members of QQuest at MIT-ADT University, Pune.",
  path: "/projects",
  keywords: ["Qiskit Projects", "Open Source Quantum", "QQuest Labs"],
});

export default function ProjectsPage() {
  const projects = getSortedProjects();

  return (
    <LayoutContainer className="py-10 sm:py-14">
      <header className="mb-10 space-y-3 border-b border-border/60 pb-8">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-brand-accent" aria-hidden="true" />
          <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-brand-accent">
            Open Source Labs
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Projects
        </h1>
        <p className="max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          Quantum computing experiments, simulators, and educational tools built
          by QQuest members, with credit to everyone involved.
        </p>
      </header>

      <ProjectsList projects={projects} />
    </LayoutContainer>
  );
}
