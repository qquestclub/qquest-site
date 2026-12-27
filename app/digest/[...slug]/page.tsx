import { MDXContent } from "@content-collections/mdx/react";
import { allDigests } from "content-collections";
import Link from "next/link";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return allDigests
    .filter((d) => !d.draft)
    .map((d) => ({ slug: d.slug.split("/") }));
}

async function DigestDetailsPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const slug = (await params).slug.join("/");
  const digest = allDigests.find((d) => d.slug === slug && !d.draft);
  if (!digest) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/digest" className="text-sm underline">
        ← All digests
      </Link>

      <header className="mt-6 mb-8">
        <p className="text-sm opacity-70">
          {digest.issue ? `Issue ${digest.issue} · ` : ""}
          {digest.date} · {digest.readTime}
        </p>
        <h1 className="mt-2 text-3xl font-bold">{digest.title}</h1>
        <p className="mt-3 opacity-80">{digest.summary}</p>
        <p className="mt-3 text-sm">By {digest.authors.join(", ")}</p>
        {digest.cover && (
          <img src={digest.cover} alt="" className="mt-6 w-full rounded-xl" />
        )}
      </header>

      {digest.toc.length > 0 && (
        <nav className="mb-8 rounded-lg border p-4">
          <p className="mb-2 font-semibold">On this page</p>
          <ul className="space-y-1">
            {digest.toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="hover:underline">
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <article className="prose dark:prose-invert max-w-none">
        {digest.mdx ? (
          <MDXContent code={digest.mdx} />
        ) : (
          <div dangerouslySetInnerHTML={{ __html: digest.html ?? "" }} />
        )}
      </article>

      <footer className="mt-10 border-t pt-4">
        <h2 className="font-semibold">Sources</h2>
        <ul className="mt-2 list-disc pl-5">
          {digest.sources.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </main>
  );
}
export const instant = false;
export default DigestDetailsPage;
