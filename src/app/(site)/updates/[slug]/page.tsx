import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { createPageMetadata } from "@/lib/metadata";
import { formatPublicationType } from "@/lib/publications/admin";
import {
  formatPublicationDay,
  getPublicPublication,
  isDatabaseConfigured,
} from "@/lib/publications/public";
import { getSiteUrl, siteName } from "@/lib/site";

/*
 * A publication's own page.
 *
 * Previously the whole archive body rendered inline on `/updates` inside a
 * `<details>` element, so no publication had a URL of its own: nothing to
 * share, nothing to put in the sitemap, no per-article metadata. The
 * `publications.slug` column was unique and used by no route.
 *
 * Rendered per request rather than prerendered: the database is not reachable
 * at build time in CI, so `generateStaticParams` would produce an empty set
 * and bake 404s into the output. The read itself is cached and tag-revalidated
 * in `lib/publications/public.ts`.
 */

type Params = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  if (!isDatabaseConfigured()) return null;
  return getPublicPublication(slug);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const publication = await load(slug);

  if (!publication) {
    return { title: "Publication not found", robots: { index: false, follow: true } };
  }

  return {
    ...createPageMetadata({
      title: publication.title,
      description: publication.excerpt || `A ${formatPublicationType(publication.type)} publication from ${siteName}.`,
      path: `/updates/${publication.slug}`,
    }),
    openGraph: {
      type: "article",
      siteName,
      title: publication.title,
      description: publication.excerpt,
      url: `${getSiteUrl()}/updates/${publication.slug}`,
      publishedTime: publication.publishedAt ?? undefined,
      modifiedTime: publication.updatedAt,
    },
  };
}

export default async function PublicationPage({ params }: Params) {
  const { slug } = await params;
  const publication = await load(slug);

  if (!publication) {
    notFound();
  }

  const published = formatPublicationDay(publication.publishedAt);
  const url = `${getSiteUrl()}/updates/${publication.slug}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: publication.title,
    description: publication.excerpt || undefined,
    datePublished: publication.publishedAt ?? undefined,
    dateModified: publication.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: getSiteUrl(),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* BreadcrumbList comes from <Breadcrumbs> via PageHero's `path`, so the
          visible trail and the structured data cannot disagree. */}
      <PageHero
        variant="light"
        crumb={publication.title}
        parent={{ label: "Updates", href: "/updates" }}
        path={`/updates/${publication.slug}`}
        kicker={formatPublicationType(publication.type)}
        title={publication.title}
        intro={publication.excerpt || undefined}
      />

      <Section tone="paper">
        <article className="measure">
          {published ? (
            <p className="mb-8 border-b border-rule pb-5 text-eyebrow uppercase tracking-[0.16em] text-stone-deep">
              Published{" "}
              <time dateTime={publication.publishedAt ?? undefined}>{published}</time>
            </p>
          ) : null}

          {publication.body ? (
            <div className="body-copy whitespace-pre-wrap">{publication.body}</div>
          ) : (
            <p className="body-copy">This publication has no further text on record.</p>
          )}

          <p className="mt-14 border-t border-rule pt-6">
            <Link href="/updates" className="text-link">
              <span aria-hidden="true">←</span> All updates
            </Link>
          </p>
        </article>
      </Section>
    </>
  );
}
