import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { getDb } from "@/db";
import { publications } from "@/db/schema";

/**
 * Public reads for the publication archive.
 *
 * Separate from `./admin` on purpose: everything here filters to
 * `status = 'published'` at the query level, so a draft cannot reach a public
 * route by accident.
 *
 * Reads are cached and tagged rather than re-queried per request. The archive
 * changes a few times a month; `/updates` was `force-dynamic`, which re-ran
 * the query on every visit. `revalidatePublications()` clears the tag when an
 * administrator saves.
 *
 * Cache Components (`use cache` / `cacheTag`) would be the newer API, but it
 * needs `cacheComponents: true`, which changes rendering app-wide. That is a
 * deliberate migration, not a side effect of this change.
 */

export const PUBLICATIONS_TAG = "publications";

/** One hour. On-demand revalidation is the real freshness mechanism. */
const REVALIDATE_SECONDS = 3600;

export type PublicPublication = {
  id: number;
  type: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  /** ISO 8601, or null when unset. A string, so the cache can serialize it. */
  publishedAt: string | null;
  updatedAt: string;
};

/**
 * Whether a database is configured at all.
 *
 * This distinguishes "no database in this environment" — a known deployment
 * state worth saying plainly — from "the query failed", which is an incident
 * and must surface as an error rather than an empty archive.
 */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

const selection = {
  id: publications.id,
  type: publications.type,
  slug: publications.slug,
  title: publications.title,
  excerpt: publications.excerpt,
  body: publications.body,
  publishedAt: publications.publishedAt,
  updatedAt: publications.updatedAt,
};

type Row = {
  id: number;
  type: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  publishedAt: Date | null;
  updatedAt: Date;
};

function toPublic(row: Row): PublicPublication {
  return {
    ...row,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const listPublicPublications = unstable_cache(
  async (): Promise<PublicPublication[]> => {
    const rows = await getDb()
      .select(selection)
      .from(publications)
      .where(eq(publications.status, "published"))
      .orderBy(desc(publications.publishedAt), desc(publications.id));

    return rows.map(toPublic);
  },
  ["publications:list"],
  { tags: [PUBLICATIONS_TAG], revalidate: REVALIDATE_SECONDS },
);

export const getPublicPublication = unstable_cache(
  async (slug: string): Promise<PublicPublication | null> => {
    const [row] = await getDb()
      .select(selection)
      .from(publications)
      .where(and(eq(publications.slug, slug), eq(publications.status, "published")))
      .limit(1);

    return row ? toPublic(row) : null;
  },
  ["publications:by-slug"],
  { tags: [PUBLICATIONS_TAG], revalidate: REVALIDATE_SECONDS },
);

export function formatPublicationDay(iso: string | null): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}
