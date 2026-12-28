export type ProjectStatus = "ongoing" | "completed" | "archived";

export interface ProjectItem {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  status: ProjectStatus;
  year: number;
  team: string[];
  repoUrl?: string;
  demoUrl?: string;
  writeupUrl?: string;
  body: string[];
  sampleNotice?: string;
  isSample: boolean;
}

export const projects: ProjectItem[] = [
  {
    slug: "sample-project",
    title: "Sample project: Bell state explorer",
    summary:
      "A sample project card that shows what a project page looks like. Replace it with a real club project.",
    tags: ["qiskit", "education"],
    status: "ongoing",
    year: 2026,
    team: ["sample-member"],
    repoUrl: "https://github.com/qquestclub",
    body: [
      "Describe the problem, the approach, the tech stack and the outcome.",
      "Link the repo, a demo and a write-up above in the front-matter.",
    ],
    sampleNotice: "This is sample content. Replace it in task M1-PRJ-01.",
    isSample: true,
  },
];

/** Look up a club project by its route slug. */
export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((item) => item.slug === slug);
}
