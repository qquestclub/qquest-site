# Guide: Adding a Cutting Qubit Digest Issue

**Cutting Qubit** issues are stored as Markdown (`.md`) or MDX (`.mdx`) files in [`content/digest/`](../content/digest/) and compiled at build/dev time by Content Collections.

---

## Architecture: Files & Data Model

### 1. Schema, Compiler & Generated Model
- **Collection definition**: [`content-collections.ts`](../content-collections.ts) defines the `digests` collection (`directory: "content/digest"`, `include: "**/*.{md,mdx}"`).
- **Validation**: Frontmatter is validated with **Zod**. Invalid or missing required fields fail the build immediately.
- **Transform (`compileBody` + `readTime`)**:
  - Markdown (`.md`) is compiled to HTML via `@content-collections/markdown`; MDX (`.mdx`) is compiled to JSX code via `@content-collections/mdx`.
  - Enabled plugins: `remark-gfm` (tables, strikethrough, task lists), a custom `remarkToc` AST pass using `github-slugger` + `mdast-util-to-string` (extracts `##` and `###` headings into `toc` and attaches `id` + `tabIndex: -1`), and `rehype-pretty-code` (`github-light` / `github-dark` syntax highlighting).
  - `slug` is derived from `doc._meta.path` (normalized with `/`).
  - `readTime` uses frontmatter `read_time` if provided, otherwise auto-calculates `Math.max(1, Math.ceil(words / 200))`.
- **Generated TypeScript model**: `.content-collections/generated/index.d.ts` (aliased as `"content-collections"` in [`tsconfig.json`](../tsconfig.json)) exports:
  - `Digest` (inferred via `GetTypeByName<typeof configuration, "digests">`)
  - `allDigests: Array<Digest>`

### 2. Application Files Using `Digest`
| File | Role | Notes |
| --- | --- | --- |
| [`content-collections.ts`](../content-collections.ts) | Schema & compiler | Validates fields, compiles `html`/`mdx`, builds `toc` and `readTime`. |
| [`content/dummy/team.ts`](../content/dummy/team.ts) | Author resolution | `resolveMember(slug)` maps `authors` slugs to `/team#<slug>` links (falls back safely to the raw slug if unmatched). |
| [`app/digest/page.tsx`](../app/digest/page.tsx) | `/digest` index page | Filters `!d.draft`, supports `?q=` search on `title`, `summary`, and `tags`, sorts newest `date` first, and projects lightweight `DigestListItem` objects. |
| [`components/digest/DigestListClient.tsx`](../components/digest/DigestListClient.tsx) | Digest list UI | Renders the featured issue card (`d.featured` or latest) and a 2-column grid for remaining issues. |
| [`app/digest/[...slug]/page.tsx`](../app/digest/%5B...slug%5D/page.tsx) | `/digest/<slug>` page | Static generation (`generateStaticParams`), `Article` + `BreadcrumbList` JSON-LD, SEO metadata, cover image, header badges, and Sources list. |
| [`components/common/MarkdownBody.tsx`](../components/common/MarkdownBody.tsx) | Body renderer | Renders `mdx` via `<MDXContent>` or `html` inside `.prose` styles. |
| [`components/digest/DigestToc.tsx`](../components/digest/DigestToc.tsx) | Table of contents | Renders inline mobile and sticky desktop scrollspy TOC from `digest.toc`. |
| [`components/digest/ReadingProgress.tsx`](../components/digest/ReadingProgress.tsx) | Progress bar | Top reading progress indicator on detail pages. |
| [`app/page.tsx`](../app/page.tsx), [`components/home/HomeHighlightsSection.tsx`](../components/home/HomeHighlightsSection.tsx), [`components/home/HomeProjectsSection.tsx`](../components/home/HomeProjectsSection.tsx) | Home showcase | Surfaces the newest non-draft issue (`HomeDigestSummary`), falling back to `HOME_COPY.showcase.digest` in [`content/site.ts`](../content/site.ts). |
| [`app/feed.xml/route.ts`](../app/feed.xml/route.ts) | RSS feed (`/feed.xml`) | Publishes all non-draft issues cached with `"use cache"` (`cacheLife("hours")`). |
| [`app/sitemap.ts`](../app/sitemap.ts) | XML sitemap | Includes all non-draft digest routes and optional cover images. |

---

## Step-by-Step: Adding a New Digest

### Step 1: Choose a File Name (Slug)
Create a new file inside `content/digest/`, for example:
- `content/digest/error-mitigation-primer.md` -> serves at `/digest/error-mitigation-primer`

Because [`app/digest/[...slug]/page.tsx`](../app/digest/%5B...slug%5D/page.tsx) is a catch-all route, nested folders like `content/digest/2026/my-issue.md` also work (`/digest/2026/my-issue`), though flat lowercase-hyphenated filenames are preferred.

### Step 2: Check Author Slugs
Open [`content/dummy/team.ts`](../content/dummy/team.ts) and find each author's `slug` (e.g., `aditya-shinde`).
- Every entry in `authors` must match `^[a-z0-9]+(?:-[a-z0-9]+)*$`.
- Matching team slugs link automatically to `/team#<slug>`; unmatched slugs still render cleanly as plain text.

### Step 3: Add Optional Cover or Inline Images
1. Place images under [`public/digest/`](../public/digest/) (e.g., `public/digest/error-mitigation-cover.png`).
2. Reference them using root-relative paths (`/digest/error-mitigation-cover.png`).
3. Supported extensions: `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, `.svg`.
4. If `cover` is omitted, Open Graph and Twitter metadata fall back automatically to `public/og-image.png`.

### Step 4: Fill Out Frontmatter
Every digest file is validated against the Zod schema in [`content-collections.ts`](../content-collections.ts):

| Field | Type | Required | Rules & Details |
| --- | --- | --- | --- |
| `title` | `string` | Yes | `5`–`120` characters. |
| `issue` | `number` | No | Positive integer (e.g., `2`). Shown as `Issue #2` / `Issue 2` and `Cutting Qubit #02` on Home. |
| `date` | `string` | Yes | `YYYY-MM-DD` (e.g., `2026-12-31`). YAML dates are normalized automatically. |
| `authors` | `string[]` | Yes | At least `1` slug matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`. |
| `tags` | `enum[]` | No | `0`–`4` values from: `"ai"`, `"quantum"`, `"web"`, `"security"`, `"hardware"`. Defaults to `[]`. |
| `summary` | `string` | Yes | `20`–`280` characters. Used in digest cards, Home showcase, RSS feed, and SEO descriptions. |
| `sources` | `{ title, url }[]` | Yes | At least `1` entry (**INV-3 mandatory citation**). `title` non-empty; `url` must start with `http://` or `https://`. |
| `cover` | `string` | No | Root-relative image path matching `^\/.+\.(png\|jpe?g\|webp\|avif\|svg)$`. |
| `featured` | `boolean` | No | Defaults to `false`. The newest `featured: true` issue is highlighted at the top of `/digest`. |
| `read_time` | `string` | No | `2`–`40` chars (e.g., `"4 min read"`). If omitted, auto-estimated at ~200 words/min. |
| `draft` | `boolean` | No | Defaults to `false`. Set `true` to hide from `/digest`, `/`, `/feed.xml`, and `/sitemap.xml`. |

### Step 5: Starter Template
Example file: `content/digest/my-quantum-topic.md` (compare with [`content/digest/india-10-qubit-quantum-chip.md`](../content/digest/india-10-qubit-quantum-chip.md)):

````markdown
---
title: "Your Concise Quantum Digest Headline"
issue: 2
date: 2026-12-31
authors:
  - aditya-shinde
tags:
  - quantum
  - hardware
summary: "A concise 1–2 sentence summary explaining what happened, why it matters, and what the primary sources support."
sources:
  - title: "Primary Paper or Official Announcement Title"
    url: "https://arxiv.org/abs/0000.00000"
# cover: "/digest/my-quantum-topic.png"
featured: false
# read_time: "4 min read"
draft: false
---

Opening paragraph introducing the paper or announcement with grounded context.

## Key takeaway

Body copy with facts tied directly to the cited sources.

### Technical breakdown

Use `##` and `###` headings to populate the "On this page" Table of Contents automatically.
GitHub-Flavored Markdown tables and syntax-highlighted code blocks are supported:

```python
from qiskit import QuantumCircuit

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
```

## What to watch next

- Open questions or upcoming hardware milestones.
````

### Step 6: Preview & Verify Locally
From `qquest-site/`:
1. Start the dev server with `bun run dev` (or `npm run dev`).
2. Inspect:
   - `http://localhost:3000/digest` — card layout, search (`?q=`), featured placement.
   - `http://localhost:3000/digest/<your-slug>` — prose formatting, tables, code highlighting, TOC sidebar/mobile card, and Sources links.
   - `http://localhost:3000/` — verify the newest non-draft issue appears in Club Highlights and Featured Work.
   - `http://localhost:3000/feed.xml` and `http://localhost:3000/sitemap.xml` — verify inclusion when `draft: false`.
3. Run the full verification suite before committing:
   ```bash
   bun run lint && bunx tsc --noEmit && bun run build
   ```
   *(Or `npm run lint && npx tsc --noEmit && npm run build`.)*
