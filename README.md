# Qquest.

> **Kyu QQuest? Because we like to ask why.**

Official website for **QQuest**, the quantum computing club of **MIT Art, Design and Technology University, Pune**. Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Three.js, and Content Collections, featuring an interactive 3D Bloch sphere experience, club events and projects, and **Cutting Qubit** — our weekly source-cited quantum digest.

---

## Screenshots

### Home Hero & 3D Bloch Sphere (Desktop — Dark Mode Default)
![QQuest Home Hero in Dark Mode](docs/screenshots/home-desktop.png)

### Cutting Qubit Digest Details (Desktop — Sticky Scrollable TOC Sidebar)
![Cutting Qubit Digest Desktop View with Sticky TOC](docs/screenshots/digest-details-desktop.png)

### Cutting Qubit Digest Details (Mobile Layout)
![Cutting Qubit Digest Mobile View](docs/screenshots/digest-mobile.png)

---

## Tech Stack

- **Framework**: Next.js 16 (`App Router`, `Turbopack`, `cacheComponents`) + React 19 + TypeScript
- **Styling & UI**: Tailwind CSS v4, `shadcn` / `@base-ui/react`, `lucide-react`, dark-mode default with Light / Dark / System switcher via `next-themes`
- **3D & Motion**: Three.js (`BlochScene`), GSAP, Lenis (`SmoothScroll`), and Motion (`prefers-reduced-motion` aware)
- **Content & RSS**: Content Collections (`@content-collections/core`, markdown & MDX, `remark-gfm`, `rehype-pretty-code`), RSS feed at `/feed.xml`
- **SEO**: Automated `/sitemap.xml`, `/robots.txt`, canonical URLs, `/og-image.png` Open Graph & Twitter large-image cards, and schema.org JSON-LD

---

## Contributing (Bun & npm)

This repository declares `"packageManager": "bun@1.4.2"` and tracks dependencies with [`bun.lock`](bun.lock), while remaining compatible with **both Bun and npm** for local development and verification.

### 1. Prerequisites

- **Node.js** `20+` (required by Next.js 16 / `@types/node`)
- **Bun** `1.4+` (recommended) and/or **npm**

### 2. Clone & Install Dependencies

From the `qquest-site/` directory:

**Using Bun (recommended):**

```bash
bun install
```

**Using npm:**

```bash
npm install --no-package-lock
```

> [!NOTE]
> Use `--no-package-lock` when installing with `npm` so you don't generate a conflicting `package-lock.json` alongside the repository's canonical `bun.lock`.

### 3. Available Commands (Bun vs npm)

| Task | Bun | npm |
| --- | --- | --- |
| Start dev server (`http://localhost:3000`) | `bun run dev` | `npm run dev` |
| Run ESLint | `bun run lint` | `npm run lint` |
| Typecheck with TypeScript | `bunx tsc --noEmit` | `npx tsc --noEmit` |
| Build for production | `bun run build` | `npm run build` |
| Serve production build locally | `bun run start` | `npm run start` |

### 4. Environment Variables (Optional)

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://qquest-club-site.vercel.app` | Base URL for `sitemap.xml`, `robots.txt`, canonical URLs, Open Graph URLs, and `/feed.xml`. |

### 5. Pull Request Checklist

1. Create a focused feature/content branch from `main`.
2. Make your edits inside `qquest-site/` following existing TypeScript, Tailwind token, and accessibility (`prefers-reduced-motion`, WCAG AA contrast, semantic headings) patterns.
3. Run lint, typecheck, and a full production build before opening a PR:
   ```bash
   # Using Bun
   bun run lint && bunx tsc --noEmit && bun run build

   # Or using npm
   npm run lint && npx tsc --noEmit && npm run build
   ```
4. Verify modified pages in both desktop (`>= 1280px`) and mobile (`~390px`) viewports, across dark and light modes.
5. Keep generated build artifacts (`.next/`, `.content-collections/`, `node_modules/`) and stray lockfiles (`package-lock.json`) out of your commit.

---

## How to Add a Digest

**Cutting Qubit** issues live in [`content/digest/`](content/digest/) as `.md` or `.mdx` files and are validated at build time by [`content-collections.ts`](content-collections.ts).

### 1. Choose a Slug & Author

- Name your file `content/digest/<your-slug>.md` (or `.mdx`). The route becomes `/digest/<your-slug>`.
- Check [`content/dummy/team.ts`](content/dummy/team.ts) for existing member `slug` values so your `authors` entry links cleanly to `/team#<slug>`.

### 2. Add Optional Images

- Place any cover or inline digest images under `public/digest/` (e.g., `public/digest/my-cover.png`).
- Reference them in frontmatter or markdown with a root-relative path: `/digest/my-cover.png` (supported formats: `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`, `.svg`).
- If `cover` is omitted, Open Graph and Twitter social cards automatically fall back to `public/og-image.png`.

### 3. Frontmatter Schema Reference

Every digest file is strictly validated with Zod:

| Field | Required | Rules & Details |
| --- | --- | --- |
| `title` | Yes | String, `5`–`120` characters. |
| `issue` | No | Positive integer (e.g. `2`). |
| `date` | Yes | ISO date `YYYY-MM-DD` (e.g. `2026-12-29`). |
| `authors` | Yes | Non-empty array of lowercase-hyphenated slugs (`^[a-z0-9]+(?:-[a-z0-9]+)*$`). |
| `tags` | No | Up to `4` tags from: `ai`, `quantum`, `web`, `security`, `hardware`. |
| `summary` | Yes | String, `20`–`280` characters. Used on digest cards, RSS feed, and SEO meta descriptions. |
| `sources` | Yes | At least `1` source `{ title, url }` with a full `http://` or `https://` URL (**INV-3 mandatory citation**). |
| `cover` | No | Root-relative image path (e.g. `/digest/issue-2.png`). |
| `featured` | No | Boolean (`false` by default). Highlights the issue at the top of `/digest`. |
| `read_time` | No | String (`2`–`40` chars, e.g. `"4 min read"`). Auto-estimated at ~200 wpm if omitted. |
| `draft` | No | Boolean (`false` by default). Set `true` while drafting to exclude from `/digest`, `/feed.xml`, and `/sitemap.xml`. |

### 4. Starter Digest Template

Create `content/digest/my-quantum-topic.md`:

````markdown
---
title: "Your Concise Quantum Digest Headline"
issue: 2
date: 2026-12-29
authors:
  - your-member-slug
tags:
  - quantum
  - hardware
summary: "A 1–2 sentence summary explaining what happened, why it matters, and what the evidence supports."
sources:
  - title: "Primary Paper or Official Announcement Title"
    url: "https://arxiv.org/abs/0000.00000"
# cover: "/digest/my-quantum-topic.png"
featured: false
# read_time: "4 min read"
draft: false
---

Opening paragraph introducing the news or paper with clear, grounded context.

## Key takeaway

Body copy with facts tied directly to the primary sources.

### Technical breakdown

Use `##` and `###` headings to automatically populate the "On this page" Table of Contents.
GitHub-Flavored Markdown tables and syntax-highlighted code blocks are supported:

```python
from qiskit import QuantumCircuit

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
```

## What to watch next

- Bullet points summarizing open questions or upcoming milestones.
````

### 5. Preview & Verify Locally

1. Run `bun run dev` (or `npm run dev`).
2. Visit `/digest` and `/digest/<your-slug>` to verify formatting, tables, code highlighting, and the sticky desktop / inline mobile Table of Contents.
3. Confirm `/feed.xml` and `/sitemap.xml` pick up your issue (when `draft: false`).
4. Run `bun run lint && bunx tsc --noEmit && bun run build` (or the `npm` equivalents) to confirm schema validation and static prerendering pass cleanly.

---

## Project Structure

```text
qquest-site/
├── app/                   # Next.js App Router pages, sitemap.ts, robots.ts, feed.xml
├── components/
│   ├── common/            # Navbar, Footer, ThemeProvider, ModeToggleBtn, JsonLd
│   ├── digest/            # DigestListClient, DigestToc, ReadingProgress
│   ├── event/             # Events listing UI
│   ├── home/              # Hero, 3D Bloch scene, Quantum gates, Particles, SmoothScroll
│   └── projects/          # Projects listing UI
├── content/
│   ├── digest/            # Markdown / MDX digest issues (validated by Content Collections)
│   ├── events/            # Markdown / MDX event pages (validated by Content Collections)
│   ├── projects/          # Markdown / MDX project pages (validated by Content Collections)
│   ├── dummy/             # Team member records
│   └── site.ts            # Site-wide copy, links, and SEO defaults
├── docs/screenshots/      # Screenshots used in this README
├── lib/                   # Content queries, performance hooks, SEO builders, utilities
├── public/                # Static assets (og-image.png, brand logos, 3D .glb models, digest/)
└── content-collections.ts # Zod schemas and markdown/MDX + TOC compiler for digests, events, projects
```

---

## Deployment

Deploy `qquest-site` on [Vercel](https://vercel.com/) or any Node.js host supporting Next.js 16:

1. Set `NEXT_PUBLIC_SITE_URL` if deploying to a custom domain.
2. Run `bun run build` (or `npm run build`) and `bun run start` (or `npm run start`).
