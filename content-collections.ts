import { defineCollection, defineConfig } from "@content-collections/core";
import { compileMarkdown } from "@content-collections/markdown";
import { compileMDX } from "@content-collections/mdx";
import GithubSlugger from "github-slugger";
import type { Root } from "mdast";
import { toString } from "mdast-util-to-string";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { z } from "zod";

type TocItem = { id: string; text: string; level: 2 | 3 };
// Edit to match the tags your site uses
const DIGEST_TAGS = ["ai", "quantum", "web", "security", "hardware"] as const;

const isoDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD"),
);

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be a slug");

const source = z.object({
  title: z.string().min(1),
  url: z.string().regex(/^https?:\/\//, "must be a full URL"),
});

const imagePath = z
  .string()
  .regex(/^\/.+\.(png|jpe?g|webp|avif|svg)$/i, "use a path like /images/x.png");

// Runs the compiler every time, so the TOC isn't left empty on a cache hit
const noCache = {
  cache: <I, O>(input: I, compute: (value: I) => Promise<O> | O) =>
    Promise.resolve(compute(input)),
};

const digests = defineCollection({
  name: "digests",
  directory: "content/digest",
  include: "**/*.{md,mdx}",

  // passthrough keeps any other frontmatter fields you have
  schema: z.object({
    title: z.string().min(5).max(120),
    issue: z.number().int().positive().optional(),
    date: isoDate,
    authors: z.array(slug).min(1, "needs at least one author (a member slug)"),
    tags: z.array(z.enum(DIGEST_TAGS)).max(4).default([]),
    summary: z.string().min(20).max(280),
    sources: z
      .array(source)
      .min(1, "an issue needs at least one source (INV-3)"),
    cover: imagePath.optional(),
    featured: z.boolean().default(false),
    read_time: z.string().min(2).max(40).optional(),
    draft: z.boolean().default(false),
    content: z.string(),
  }),

  transform: async (doc) => {
    const toc: TocItem[] = [];

    const remarkToc = () => (tree: Root) => {
      const slugger = new GithubSlugger();
      visit(tree, "heading", (node) => {
        if (node.depth !== 2 && node.depth !== 3) return;
        const text = toString(node).trim();
        if (!text) return;

        const id = slugger.slug(text);
        toc.push({ id, text, level: node.depth });
        node.data = {
          ...node.data,
          hProperties: { id, tabIndex: -1 },
        } as typeof node.data;
      });
    };

    const options = {
      remarkPlugins: [remarkGfm, remarkToc],
      rehypePlugins: [
        [
          rehypePrettyCode,
          { theme: { light: "github-light", dark: "github-dark" } },
        ],
      ],
    } as Parameters<typeof compileMarkdown>[2];

    const isMdx = doc._meta.extension === "mdx";
    const html = isMdx
      ? undefined
      : await compileMarkdown(noCache, doc, options);
    const mdx = isMdx ? await compileMDX(noCache, doc, options) : undefined;

    return {
      ...doc,
      slug: doc._meta.path.replace(/\\/g, "/"),
      format: isMdx ? ("mdx" as const) : ("md" as const),
      readTime:
        doc.read_time ??
        Math.max(1, Math.ceil(doc.content.split(/\s+/).length / 200)),
      toc,
      html,
      mdx,
    };
  },
});

export default defineConfig({
  content: [digests],
});
