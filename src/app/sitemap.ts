import type { MetadataRoute } from "next";
import { getSiteUrl, publicRoutes } from "@/lib/site";
import { isDatabaseConfigured, listPublicPublications } from "@/lib/publications/public";

/*
 * Published publications now have their own URLs, so they belong in the
 * sitemap. The read is the same cached, tag-revalidated one the archive uses.
 *
 * A failure here degrades to the static routes rather than taking the sitemap
 * down: a partial sitemap is far better than a 500, and search engines re-read
 * it. This is the one place a swallowed error is the right call — and it is
 * logged, unlike the `catch { items = [] }` this change removed from the
 * archive page, where an outage was being rendered to visitors as "nothing
 * published yet".
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/updates" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/contact" ? 0.9 : 0.7,
  }));

  if (!isDatabaseConfigured()) {
    return staticEntries;
  }

  try {
    const publications = await listPublicPublications();

    return [
      ...staticEntries,
      ...publications.map((publication) => ({
        url: `${base}/updates/${publication.slug}`,
        lastModified: new Date(publication.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ];
  } catch (error) {
    console.error("sitemap: could not read publications, serving static routes only", error);
    return staticEntries;
  }
}
