# Guide: Adding a Club Project

Club projects are stored as Markdown (`.md`) or MDX (`.mdx`) files in [`content/projects/`](../content/projects/) and validated/compiled by Content Collections.

---

## Architecture: Files & Data Model

### 1. Schema, Compiler & Generated Model
- **Collection definition**: [`content-collections.ts`](../content-collections.ts) defines the `projects` collection (`directory: "content/projects"`, `include: "**/*.{md,mdx}"`).
- **Validation**: Frontmatter is validated with **Zod** at build and dev startup.
- **Transform (`compileBody`)**:
  - Compiles `.md` to `html` via `@content-collections/markdown` or `.mdx` to `mdx` via `@content-collections/mdx` (with `remark-gfm`, `remarkToc` heading IDs, and `rehype-pretty-code`).
  - Derives `slug` from `doc._meta.path` (normalized with `/`).
- **Generated TypeScript model**: `.content-collections/generated/index.d.ts` (aliased as `"content-collections"` in [`tsconfig.json`](../tsconfig.json)) exports:
  - `Project` (inferred via `GetTypeByName<typeof configuration, "projects">`)
  - `allProjects: Array<Project>`

### 2. Application Files Using `Project`
| File | Role | Notes |
| --- | --- | --- |
| [`content-collections.ts`](../content-collections.ts) | Schema & compiler | Validates fields and compiles Markdown/MDX body (`html` / `mdx`). |
| [`lib/projects.ts`](../lib/projects.ts) | Query & projection layer | Exports `ProjectListItem`, `HomeProjectSummary`, `getSortedProjects()`, `getProjectBySlug(slug)`, and `getFeaturedProjectSummary()`. |
| [`content/dummy/team.ts`](../content/dummy/team.ts) | Contributor lookup | `resolveMember(slug)` maps each `team` slug to `/team#<slug>` (falls back to displaying the slug string if not listed). |
| [`app/projects/page.tsx`](../app/projects/page.tsx) | `/projects` listing page | Fetches `getSortedProjects()` and renders `<ProjectsList />`. |
| [`components/projects/ProjectsList.tsx`](../components/projects/ProjectsList.tsx) | Projects grid UI | Client component rendering project cards (`year`, `status`, `Sample` badge, `title`, `summary`, `tags`, detail link, and optional `Repository` link). |
| [`app/projects/[slug]/page.tsx`](../app/projects/%5Bslug%5D/page.tsx) | `/projects/<slug>` detail page | Static generation (`generateStaticParams` with empty-collection fallback guard), SEO metadata (`noIndex` when `isSample: true`), JSON-LD (`SoftwareSourceCode` + `BreadcrumbList` when `!isSample`), placeholder notice, body prose, team cards, and repository/demo/write-up links. |
| [`components/common/MarkdownBody.tsx`](../components/common/MarkdownBody.tsx) | Body renderer | Renders `project.mdx` or `project.html` inside shared `.prose` styles. |
| [`app/page.tsx`](../app/page.tsx), [`components/home/HomeClient.tsx`](../components/home/HomeClient.tsx), [`components/home/HomeProjectsSection.tsx`](../components/home/HomeProjectsSection.tsx) | Home showcase | Displays `getFeaturedProjectSummary()` in the "Featured Work" section & dialog modal, falling back to `HOME_COPY.showcase.project` in [`content/site.ts`](../content/site.ts). |
| [`app/sitemap.ts`](../app/sitemap.ts) | XML sitemap | Publishes all projects where `isSample: false`. |

### 3. Sorting & Home Selection Rules
In [`lib/projects.ts`](../lib/projects.ts), `sortProjects` orders items deterministically by:
1. Non-sample projects first (`isSample: false` before `isSample: true`).
2. `year` descending (newest year first).
3. `status` priority: `ongoing` -> `completed` -> `archived`.
4. Alphabetical `title` tiebreaker.

The first item returned by `sortProjects` is used as the featured project on `/`.

---

## Step-by-Step: Adding a New Project

### Step 1: Create the File (Flat Slug)
Create a `.md` (or `.mdx`) file **directly inside `content/projects/`**:
- `content/projects/vqe-molecular-sim.md` -> serves at `/projects/vqe-molecular-sim`

> [!IMPORTANT]
> [`app/projects/[slug]/page.tsx`](../app/projects/%5Bslug%5D/page.tsx) is a single-segment `[slug]` route, so do **not** place project files inside nested subdirectories under `content/projects/`. Use lowercase letters, numbers, and hyphens for the filename.

### Step 2: Check Team Member Slugs
Open [`content/dummy/team.ts`](../content/dummy/team.ts) and find the `slug` for each contributor (e.g., `aditya-shinde`).
- Every entry in `team` must match `^[a-z0-9]+(?:-[a-z0-9]+)*$`.
- Listed members link automatically to `/team#<slug>`; unlisted slugs still render cleanly as contributor cards.

### Step 3: Fill Out Frontmatter
Every project file is validated against the Zod schema in [`content-collections.ts`](../content-collections.ts):

| Field | Type | Required | Rules & Details |
| --- | --- | --- | --- |
| `title` | `string` | Yes | Non-empty string (`min(1)`). |
| `summary` | `string` | Yes | Non-empty string (`min(1)`). Shown on `/projects`, Home Featured Work, and meta descriptions. |
| `tags` | `string[]` | No | Free-form tag strings (e.g., `["qiskit", "vqe", "python"]`). Defaults to `[]`. |
| `status` | `enum` | Yes | One of `"ongoing"`, `"completed"`, or `"archived"`. |
| `year` | `number` | Yes | Integer (e.g., `2026`). |
| `team` | `string[]` | Yes | At least `1` slug matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`. |
| `repoUrl` | `string` | No | Full `http://` or `https://` URL. Renders `Repository` / `GitHub Repository` button and JSON-LD `codeRepository`. |
| `demoUrl` | `string` | No | Full `http://` or `https://` URL. Renders `Live Demo` button on `/projects/<slug>`. |
| `writeupUrl` | `string` | No | Full `http://` or `https://` URL. Renders `Project Write-up` button on `/projects/<slug>`. |
| `sampleNotice` | `string` | No | Optional placeholder notice displayed in an amber callout above the overview. |
| `isSample` | `boolean` | No | Defaults to `false`. Set `false` for real projects so they rank ahead of samples, include JSON-LD, set `robots` indexable, and appear in `/sitemap.xml`. |

### Step 4: Starter Template
Example file: `content/projects/bell-state-tomography.md` (compare with [`content/projects/sample-project.md`](../content/projects/sample-project.md)):

```markdown
---
title: "Bell State Tomography on IBM Quantum"
summary: "Measuring entanglement fidelity and readout noise across two-qubit Bell circuits on real superconducting hardware."
tags:
  - qiskit
  - tomography
  - python
status: ongoing
year: 2026
team:
  - aditya-shinde
repoUrl: "https://github.com/qquestclub/bell-state-tomography"
# demoUrl: "https://..."
# writeupUrl: "https://..."
isSample: false
---

## Problem

Statevector simulators produce ideal probabilities, whereas real superconducting processors introduce gate error, decoherence, and measurement bias.

## Approach

We construct $|\Phi^+\rangle = \frac{1}{\sqrt{2}}(|00\rangle + |11\rangle)$ circuits in Qiskit 1.0, run state tomography across multiple shot counts, and compare measured density matrices against ideal expectations.

## Stack & Outcome

- **SDK**: Qiskit 1.0, Python, Matplotlib
- **Output**: Open-source notebooks and fidelity benchmarks for campus workshops.
```

> [!NOTE]
> Once you publish a real project with `isSample: false`, you can remove [`content/projects/sample-project.md`](../content/projects/sample-project.md) (or keep it temporarily—real projects automatically sort ahead of sample entries and replace the sample card on the Home page).

### Step 5: Preview & Verify Locally
From `qquest-site/`:
1. Start the dev server with `bun run dev` (or `npm run dev`).
2. Inspect:
   - `http://localhost:3000/projects` — card order, year/status badges, tags, and repository link.
   - `http://localhost:3000/projects/<your-slug>` — Markdown body formatting, team member links, and Repo/Demo/Write-up buttons.
   - `http://localhost:3000/` — verify your featured project appears in Featured Work and opens cleanly in the inspection modal.
   - `http://localhost:3000/sitemap.xml` — verify `/projects/<your-slug>` appears when `isSample: false`.
3. Run the full verification suite before committing:
   ```bash
   bun run lint && bunx tsc --noEmit && bun run build
   ```
   *(Or `npm run lint && npx tsc --noEmit && npm run build`.)*
