import { allDigests } from "content-collections";
import Link from "next/link";

async function DigestPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().toLowerCase();

  const digests = allDigests
    .filter((d) => !d.draft)
    .filter((d) =>
      [d.title, d.summary, ...d.tags].join(" ").toLowerCase().includes(query),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Digest</h1>

      <form className="mb-8 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search digests..."
          aria-label="Search digests"
          className="w-full rounded-lg border px-4 py-2"
        />
        <button type="submit" className="rounded-lg border px-4 py-2">
          Search
        </button>
      </form>

      {digests.length === 0 ? (
        <p>No digests found.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {digests.map((d) => (
            <Link
              key={d.slug}
              href={`/digest/${d.slug}`}
              className="overflow-hidden rounded-xl border transition hover:shadow-lg"
            >
              {d.cover && (
                <img
                  src={d.cover}
                  alt=""
                  className="h-40 w-full object-cover"
                />
              )}
              <div className="p-4">
                <p className="text-sm opacity-70">
                  {d.date} · {d.readTime}
                </p>
                <h2 className="mt-1 text-lg font-semibold">{d.title}</h2>
                <p className="mt-2 text-sm opacity-80">{d.summary}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {d.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border px-2 py-0.5 text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

export const instant = false;
export default DigestPage;
