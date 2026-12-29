/**
 * Renders schema.org JSON-LD structured data safely in a server component,
 * escaping `<` characters so arbitrary content cannot terminate the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const serialized = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
