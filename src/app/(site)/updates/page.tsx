import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { StateBanner } from "@/components/ui/StateBanner";
import { createPageMetadata } from "@/lib/metadata";
import { formatPublicationType } from "@/lib/publications/admin";
import {
  formatPublicationDay,
  isDatabaseConfigured,
  listPublicPublications,
} from "@/lib/publications/public";

export const metadata: Metadata = createPageMetadata({
  title: "Origina Updates",
  description: "News, research publications, and institutional updates from ORIGINA.",
  path: "/updates",
});

/*
 * Rendered per request; the database read is cached and tag-revalidated in
 * `lib/publications/public.ts`, so this no longer re-queries on every visit.
 * The route stays dynamic because the database is not reachable at build time
 * in CI — prerendering would bake "archive unavailable" into the output.
 *
 * Note what is NOT here any more: `catch { items = [] }`. A failed query now
 * propagates to `error.tsx` instead of rendering as an empty archive, which
 * made an outage indistinguishable from having published nothing.
 */
export const dynamic = "force-dynamic";

export default async function UpdatesPage() {
  const configured = isDatabaseConfigured();
  const items = configured ? await listPublicPublications() : [];

  return (
    <>
      <PageHero
        variant="light"
        crumb="Updates"
        kicker="Knowledge & progress"
        title={
          <>
            Origina
            <br />
            <span className="text-brand-accent-readable">updates.</span>
          </>
        }
        intro="News, research records, and institutional field notes."
      />

      <Section tone="sunk" eyebrow="Archive" title="Publications">
        {!configured ? (
          <StateBanner tone="info" className="max-w-(--measure)">
            The publication archive is not available in this environment.
          </StateBanner>
        ) : items.length === 0 ? (
          <div className="state-block">
            <p className="state-block__title">Nothing published yet.</p>
            <p className="state-block__body">
              Institutional updates, research records and field notes will appear here as they are
              released.
            </p>
            <Link href="/contact" className="text-link">
              Enquire about our work <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : (
          <ul className="flex list-none flex-col gap-0">
            {items.map((item) => (
              <li key={item.id} className="border-t border-rule last:border-b">
                <Link
                  href={`/updates/${item.slug}`}
                  className="group block py-8 transition-colors hover:bg-paper sm:py-10"
                >
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="text-eyebrow font-semibold uppercase tracking-[0.18em] text-brand-accent-readable">
                      {formatPublicationType(item.type)}
                    </span>
                    {item.publishedAt ? (
                      <time
                        dateTime={item.publishedAt}
                        className="text-eyebrow uppercase tracking-[0.12em] text-stone-deep"
                      >
                        {formatPublicationDay(item.publishedAt)}
                      </time>
                    ) : null}
                  </div>

                  <h2 className="mt-3 font-serif text-lead text-ink transition-colors group-hover:text-brand-accent-readable">
                    {item.title}
                  </h2>

                  {item.excerpt ? (
                    <p className="mt-3 max-w-(--measure) body-copy">{item.excerpt}</p>
                  ) : null}

                  <span className="mt-4 inline-flex items-center gap-2 text-eyebrow font-semibold uppercase tracking-[0.14em] text-ink">
                    Read publication
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
