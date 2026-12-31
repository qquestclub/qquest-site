import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  Users,
} from "lucide-react";
import { allProjects } from "content-collections";
import { JsonLd } from "@/components/common/JsonLd";
import { LayoutContainer } from "@/components/common/LayoutContainer";
import { MarkdownBody } from "@/components/common/MarkdownBody";
import { buttonVariants } from "@/components/ui/button";
import { resolveMember } from "@/content/dummy/team";
import { SITE } from "@/content/site";
import { getProjectBySlug } from "@/lib/projects";
import { buildPageMetadata, getBaseUrl, toAbsoluteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  if (allProjects.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return allProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  return buildPageMetadata({
    title: project.title,
    description: project.summary,
    path: `/projects/${project.slug}`,
    keywords: [...project.tags],
    noIndex: project.isSample,
  });
}

export const instant = false;
export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const resolvedTeam = project.team.map((memberSlug) =>
    resolveMember(memberSlug),
  );
  const projectLinks = [
    project.repoUrl
      ? { label: "GitHub Repository", url: project.repoUrl, primary: true }
      : null,
    project.demoUrl
      ? { label: "Live Demo", url: project.demoUrl, primary: false }
      : null,
    project.writeupUrl
      ? { label: "Project Write-up", url: project.writeupUrl, primary: false }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const projectUrl = toAbsoluteUrl(`/projects/${project.slug}`);
  const structuredData = project.isSample
    ? null
    : {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "SoftwareSourceCode",
            name: project.title,
            description: project.summary,
            url: projectUrl,
            ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
            keywords: project.tags.join(", "),
            author: resolvedTeam.map((person) => ({
              "@type": "Person",
              name: person.name,
            })),
            publisher: {
              "@type": "Organization",
              name: SITE.name,
              url: getBaseUrl(),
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
                name: "Projects",
                item: toAbsoluteUrl("/projects"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: project.title,
                item: projectUrl,
              },
            ],
          },
        ],
      };

  return (
    <LayoutContainer width="prose" className="py-10 sm:py-14">
      {structuredData && <JsonLd data={structuredData} />}
      <Link
        href="/projects"
        className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-brand-accent"
      >
        <ArrowLeft
          className="size-4 transition-transform group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        All projects
      </Link>

      <header className="mt-6 border-b border-border/70 pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-muted-foreground">
            {project.year}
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

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {project.title}
        </h1>

        <p className="mt-4 max-w-[75ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {project.summary}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border/80 bg-secondary/60 px-3 py-0.5 font-mono text-xs text-secondary-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      <div className="mt-8 space-y-10">
        {(project.sampleNotice || project.isSample) && (
          <blockquote className="rounded-r-lg border-l-2 border-amber-500/60 bg-amber-500/5 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            <strong className="font-semibold text-foreground">
              Placeholder.
            </strong>{" "}
            {project.sampleNotice ??
              "This is sample project content. Replace it with a real club project."}
          </blockquote>
        )}

        {(project.mdx || project.html?.trim()) && (
          <section aria-label="Project overview">
            <MarkdownBody html={project.html} mdx={project.mdx} />
          </section>
        )}

        <section
          aria-labelledby="project-team-heading"
          className="border-t border-border/70 pt-8"
        >
          <h2
            id="project-team-heading"
            className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground"
          >
            <Users className="size-4 text-brand-accent" aria-hidden="true" />
            Team
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {resolvedTeam.map((person) => (
              <li key={person.slug}>
                {person.member ? (
                  <Link
                    href={`/team#${person.slug}`}
                    className="block rounded-xl border border-border/70 bg-card/60 p-4 transition-colors hover:border-brand-accent/50"
                  >
                    <p className="font-medium text-foreground">{person.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {person.member.role} · Batch {person.member.batch}
                    </p>
                  </Link>
                ) : (
                  <div className="rounded-xl border border-border/70 bg-card/60 p-4">
                    <p className="font-medium text-foreground">{person.name}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        {projectLinks.length > 0 && (
          <section
            aria-labelledby="project-links-heading"
            className="border-t border-border/70 pt-8"
          >
            <h2
              id="project-links-heading"
              className="text-xl font-semibold tracking-tight text-foreground"
            >
              Links
            </h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {projectLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({
                      variant: item.primary ? "default" : "outline",
                      size: "default",
                    }),
                    "gap-2",
                    item.primary
                      ? "bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover"
                      : "hover:border-brand-accent/50 hover:text-brand-accent",
                  )}
                >
                  {item.primary ? (
                    <FolderGit2 className="size-4" aria-hidden="true" />
                  ) : (
                    <ExternalLink className="size-4" aria-hidden="true" />
                  )}
                  {item.label}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </LayoutContainer>
  );
}
