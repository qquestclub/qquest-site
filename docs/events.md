# Guide: Adding a Club Event

Club events are stored as Markdown (`.md`) or MDX (`.mdx`) files in [`content/events/`](../content/events/) and validated/compiled by Content Collections.

---

## Architecture: Files & Data Model

### 1. Schema, Compiler & Generated Model
- **Collection definition**: [`content-collections.ts`](../content-collections.ts) defines the `events` collection (`directory: "content/events"`, `include: "**/*.{md,mdx}"`).
- **Validation**: Frontmatter is validated with **Zod** at build and dev startup.
- **Transform (`compileBody`)**:
  - Compiles `.md` to `html` via `@content-collections/markdown` or `.mdx` to `mdx` via `@content-collections/mdx` (with `remark-gfm`, `remarkToc` heading IDs, and `rehype-pretty-code`).
  - Derives `slug` from `doc._meta.path` (normalized with `/`).
- **Generated TypeScript model**: `.content-collections/generated/index.d.ts` (aliased as `"content-collections"` in [`tsconfig.json`](../tsconfig.json)) exports:
  - `Event` (inferred via `GetTypeByName<typeof configuration, "events">`)
  - `allEvents: Array<Event>`

### 2. Application Files Using `Event`
| File | Role | Notes |
| --- | --- | --- |
| [`content-collections.ts`](../content-collections.ts) | Schema & compiler | Validates fields (including ISO 8601 datetime with offset) and compiles Markdown/MDX body. |
| [`lib/events.ts`](../lib/events.ts) | Query & IST formatters | Exports `EventListItem`, `HomeEventSummary`, `splitEventsByDate(now)`, `getEventBySlug(slug)`, `getFeaturedEventSummary()`, `formatEventDateIST`, `formatEventShortDateIST`, and `formatEventMetaIST` (all formatted in `Asia/Kolkata` / IST). |
| [`app/events/page.tsx`](../app/events/page.tsx) | `/events` listing page | Uses `<Suspense>` + `await io()` to evaluate `splitEventsByDate(new Date())` at request time without breaking `cacheComponents: true`. |
| [`components/event/EventsList.tsx`](../components/event/EventsList.tsx) | Timeline UI | Renders **Upcoming** (chronological ascending) and **Past** (reverse-chronological descending) sections with mode badges, IST date/time, sessions preview, and links. |
| [`app/events/[slug]/page.tsx`](../app/events/%5Bslug%5D/page.tsx) | `/events/<slug>` detail page | Static generation (`generateStaticParams` with empty-collection fallback guard), SEO metadata (`noIndex` when `isSample: true`), JSON-LD (`Event` + `BreadcrumbList` when `!isSample`), `Register` / `Event website` CTAs, `Sessions` grid, placeholder banner when `isSample: true`, and body prose. |
| [`components/common/MarkdownBody.tsx`](../components/common/MarkdownBody.tsx) | Body renderer | Renders `event.mdx` or `event.html` inside shared `.prose` styles. |
| [`app/page.tsx`](../app/page.tsx), [`components/home/HomeClient.tsx`](../components/home/HomeClient.tsx), [`components/home/HomeHighlightsSection.tsx`](../components/home/HomeHighlightsSection.tsx), [`components/home/HomeProjectsSection.tsx`](../components/home/HomeProjectsSection.tsx) | Home showcase | Displays `getFeaturedEventSummary()` in Club Highlights (with client-evaluated upcoming pulse via `useSyncExternalStore`) and Featured Work + modal, falling back to `HOME_COPY.showcase.qff` in [`content/site.ts`](../content/site.ts). |
| [`app/sitemap.ts`](../app/sitemap.ts) | XML sitemap | Publishes all events where `isSample: false` with `startsAt` as `lastModified`. |

---

## Step-by-Step: Adding a New Event

### Step 1: Create the File (Flat Slug)
Create a `.md` (or `.mdx`) file **directly inside `content/events/`**:
- `content/events/quantum-study-jam-2027.md` -> serves at `/events/quantum-study-jam-2027`

> [!IMPORTANT]
> [`app/events/[slug]/page.tsx`](../app/events/%5Bslug%5D/page.tsx) is a single-segment `[slug]` route, so do **not** place event files inside nested subdirectories under `content/events/`. Use lowercase letters, numbers, and hyphens for the filename.

### Step 2: Fill Out Frontmatter
Every event file is validated against the Zod schema in [`content-collections.ts`](../content-collections.ts):

| Field | Type | Required | Rules & Details |
| --- | --- | --- | --- |
| `title` | `string` | Yes | Non-empty string (`min(1)`). |
| `startsAt` | `string` | Yes | ISO 8601 datetime **with timezone offset** (e.g., `"2026-11-03T09:30:00+05:30"`). Always wrap in quotes so YAML does not coerce it into a UTC `Date` object. |
| `mode` | `enum` | Yes | One of `"in-person"`, `"online"`, or `"hybrid"`. |
| `location` | `string` | Yes | Venue or platform description (e.g., `"MIT Art, Design and Technology University, Pune"` or `"Discord & Google Meet"`). |
| `summary` | `string` | Yes | Non-empty string (`min(1)`). Shown on `/events`, Home showcase, and SEO descriptions. |
| `registrationUrl` | `string` | No | Full `http://` or `https://` URL. Renders primary `Register` CTA button. |
| `micrositeUrl` | `string` | No | Full `http://` or `https://` URL. Renders `Event website` / `Event Microsite` button. |
| `sessions` | `{ title, detail }[]` | No | Optional session cards shown on `/events`, `/events/<slug>`, and the Home Featured Work modal. |
| `isSample` | `boolean` | No | Defaults to `false`. Set `false` for real events; `true` adds a `Sample` badge, `Placeholder.` notice, `noindex`, and excludes from `/sitemap.xml`. |

### Step 3: How Upcoming vs. Past & Home Selection Work
- **`/events` partitioning**: [`splitEventsByDate`](../lib/events.ts) compares `startsAt` against the current request timestamp (`new Date()`):
  - `startsAt >= now` -> **Upcoming** (sorted earliest upcoming first).
  - `startsAt < now` -> **Past** (sorted most recent past first).
- **Display timezone**: [`lib/events.ts`](../lib/events.ts) formats all timestamps deterministically in IST (`Asia/Kolkata`, e.g., `3 Nov 2026, 9:30 AM IST`).
- **Home showcase selection**: [`getFeaturedEventSummary`](../lib/events.ts) prefers non-sample events (`!isSample`) and picks the event with the latest `startsAt` timestamp.

### Step 4: Starter Template
Example file: `content/events/quantum-101-spring-2027.md` (compare with [`content/events/qff-2026.md`](../content/events/qff-2026.md)):

```markdown
---
title: "Quantum 101: Circuits & Entanglement"
startsAt: "2027-02-14T10:00:00+05:30"
mode: in-person
location: "MIT Art, Design and Technology University, Pune"
summary: "An introductory campus workshop on qubits, single-qubit gates, and running Bell states with Qiskit."
registrationUrl: "https://example.com/register"
# micrositeUrl: "https://example.com/event"
sessions:
  - title: "Linear Algebra Warmup"
    detail: "Vectors, superposition, and measurement — no physics background needed."
  - title: "First Qiskit Circuit"
    detail: "Hands-on lab building and simulating a Bell state. Bring a laptop."
isSample: false
---

Open to students across all engineering streams and academic years at MIT-ADT University.

## What to bring

- A laptop with Python 3.10+ installed (or access to Google Colab).
- Curiosity and questions.

## Prerequisites

No prior quantum mechanics required; basic familiarity with Python syntax helps for the second session.
```

### Step 5: Preview & Verify Locally
From `qquest-site/`:
1. Start the dev server with `bun run dev` (or `npm run dev`).
2. Inspect:
   - `http://localhost:3000/events` — verify the event lands in **Upcoming** or **Past** with the right IST date/time, mode badge, sessions, and links.
   - `http://localhost:3000/events/<your-slug>` — verify Sessions cards, CTAs, and rendered Markdown body.
   - `http://localhost:3000/` — verify the featured event updates in Club Highlights and Featured Work (including the modal).
   - `http://localhost:3000/sitemap.xml` — verify `/events/<your-slug>` appears when `isSample: false`.
3. Run the full verification suite before committing:
   ```bash
   bun run lint && bunx tsc --noEmit && bun run build
   ```
   *(Or `npm run lint && npx tsc --noEmit && npm run build`.)*
