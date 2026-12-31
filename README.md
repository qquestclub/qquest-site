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

## Content Guides

All **Digests**, **Events**, and **Projects** are authored as Markdown (`.md`) or MDX (`.mdx`) files and validated/compiled at build time by Content Collections in [`content-collections.ts`](content-collections.ts).

Follow the step-by-step guides in [`docs/`](docs/) to add or update content and understand the models, helpers, and routes involved:

| Collection | Directory | Guide | Covers |
| --- | --- | --- | --- |
| **Digest (Cutting Qubit)** | [`content/digest/`](content/digest/) | **[`docs/digest.md`](docs/digest.md)** | `Digest` / `allDigests` model, author & image rules, TOC & RSS (`/feed.xml`), frontmatter schema, starter template |
| **Events** | [`content/events/`](content/events/) | **[`docs/events.md`](docs/events.md)** | `Event` / `allEvents` model, `lib/events.ts`, IST timestamps, upcoming/past partitioning, sessions, starter template |
| **Projects** | [`content/projects/`](content/projects/) | **[`docs/projects.md`](docs/projects.md)** | `Project` / `allProjects` model, `lib/projects.ts`, team lookup, sorting & Home selection, starter template |

---

## Project Structure

```text
qquest-site/
├── app/                   # Next.js App Router pages, sitemap.ts, robots.ts, feed.xml
├── components/
│   ├── common/            # Navbar, Footer, MarkdownBody, ThemeProvider, ModeToggleBtn, JsonLd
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
├── docs/                  # Content guides (digest.md, events.md, projects.md) & screenshots
├── lib/                   # Content queries, performance hooks, SEO builders, utilities
├── public/                # Static assets (og-image.png, brand logos, 3D .glb models, digest/)
└── content-collections.ts # Zod schemas and markdown/MDX + TOC compiler for digests, events, projects
```

---

## Deployment

Deploy `qquest-site` on [Vercel](https://vercel.com/) or any Node.js host supporting Next.js 16:

1. Set `NEXT_PUBLIC_SITE_URL` if deploying to a custom domain.
2. Run `bun run build` (or `npm run build`) and `bun run start` (or `npm run start`).
