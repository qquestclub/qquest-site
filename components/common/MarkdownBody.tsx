import { MDXContent } from "@content-collections/mdx/react";
import { cn } from "@/lib/utils";

interface MarkdownBodyProps {
  html?: string;
  mdx?: string;
  className?: string;
}

/**
 * Renders compiled Content Collections Markdown (`html`) or MDX (`mdx`)
 * with shared Tailwind Typography and heading scroll-margin styles.
 */
export function MarkdownBody({ html, mdx, className }: MarkdownBodyProps) {
  if (!mdx && !html?.trim()) {
    return null;
  }

  return (
    <article
      className={cn(
        "prose prose-neutral dark:prose-invert max-w-[75ch] prose-headings:scroll-mt-24 prose-headings:tracking-tight prose-a:text-brand-accent prose-a:underline-offset-4",
        className,
      )}
    >
      {mdx ? (
        <MDXContent code={mdx} />
      ) : (
        <div dangerouslySetInnerHTML={{ __html: html ?? "" }} />
      )}
    </article>
  );
}
