import { serializeJsonLd } from "@/lib/structured-data";

/** Structured data for search engines. Renders nothing visible. */
export function JsonLd({ data }: { data: Parameters<typeof serializeJsonLd>[0] }) {
  return (
    <script
      type="application/ld+json"
      // A plain <script>, not next/script: JSON-LD is data, not code to load.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
