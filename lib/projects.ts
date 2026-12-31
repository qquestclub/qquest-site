import { allProjects, type Project } from "content-collections";

export type ProjectListItem = Pick<
  Project,
  | "slug"
  | "title"
  | "summary"
  | "tags"
  | "status"
  | "year"
  | "repoUrl"
  | "isSample"
>;

export type HomeProjectSummary = Pick<
  Project,
  "slug" | "title" | "summary" | "tags" | "status" | "year" | "repoUrl"
>;

const STATUS_PRIORITY: Record<Project["status"], number> = {
  ongoing: 0,
  completed: 1,
  archived: 2,
};

function sortProjects(items: readonly Project[]): Project[] {
  return items.toSorted(
    (a, b) =>
      Number(a.isSample) - Number(b.isSample) ||
      b.year - a.year ||
      STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status] ||
      a.title.localeCompare(b.title),
  );
}

/** Return projects sorted with real projects first, newest year, and active status. */
export function getSortedProjects(): ProjectListItem[] {
  return sortProjects(allProjects).map((project) => ({
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    tags: [...project.tags],
    status: project.status,
    year: project.year,
    repoUrl: project.repoUrl,
    isSample: project.isSample,
  }));
}

/** Look up a club project by its route slug. */
export function getProjectBySlug(slug: string): Project | undefined {
  return allProjects.find((item) => item.slug === slug);
}

/** Pick the featured project for the Home page deterministically. */
export function getFeaturedProjectSummary(): HomeProjectSummary | undefined {
  const [featured] = sortProjects(allProjects);
  if (!featured) return undefined;

  return {
    slug: featured.slug,
    title: featured.title,
    summary: featured.summary,
    tags: [...featured.tags],
    status: featured.status,
    year: featured.year,
    repoUrl: featured.repoUrl,
  };
}
