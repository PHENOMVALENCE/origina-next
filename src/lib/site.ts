export const siteName = "ORIGINA";
export const siteTagline = "Biology First™";
export const siteDescription =
  "ORIGINA is a multi-divisional innovation institution built at the intersection of biology, clinical science, technology, and human wellbeing. Beginning in Africa. Serving the world.";

import { roadmapItems } from "@/lib/content/future";

function normalizeSiteUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return new URL(withProtocol).origin;
  } catch {
    return undefined;
  }
}

export function getSiteUrl(): string {
  return (
    normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeSiteUrl(process.env.ORIGINA_SITE_URL) ??
    normalizeSiteUrl(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
    "https://origina.co"
  );
}

export const socialImagePath = "/img/founder/founder-07.jpeg";

export function getSocialImageUrl(): string {
  return `${getSiteUrl()}${socialImagePath}`;
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ORIGINA",
  alternateName: "ORIGINA™",
  url: getSiteUrl(),
  foundingDate: "2024",
  slogan: "Biology First™",
  founder: {
    "@type": "Person",
    name: "Dr. Elizabeth Consoli",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dar es Salaam",
    addressCountry: "TZ",
  },
} as const;

/**
 * `BreadcrumbList` structured data for a nested route.
 *
 * The visible `Breadcrumbs` component already renders the trail; this exposes
 * the same trail to search engines. Pass the full path including Home.
 */
export function breadcrumbJsonLd(trail: Array<{ name: string; path: string }>) {
  const base = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: `${base}${entry.path === "/" ? "" : entry.path}`,
    })),
  };
}

/**
 * `Person` structured data for the founder.
 *
 * Deliberately minimal: name, role and affiliation only. No awards,
 * credentials, qualifications or honours are asserted here — none are
 * verifiable from the approved source content, and inventing them is exactly
 * the claim-safety failure the content rules forbid.
 */
export const founderJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Dr. Elizabeth Consoli",
  jobTitle: "Founder",
  worksFor: {
    "@type": "Organization",
    name: siteName,
    url: getSiteUrl(),
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dar es Salaam",
    addressCountry: "TZ",
  },
} as const;

/** Public routes included in sitemap.xml */
export const publicRoutes = [
  "",
  "/platforms",
  "/about",
  "/science",
  "/biology-first",
  "/science/evidence",
  "/science/regulatory",
  "/science/quality",
  "/intellectual-property",
  "/science/responsible-science",
  "/labs",
  "/divisions",
  "/divisions/b-melanox",
  "/divisions/bettyworld",
  "/divisions/bvalence",
  "/divisions/divine",
  "/divisions/novia",
  "/divisions/skin-safari",
  "/founder",
  "/africa",
  "/future",
  ...roadmapItems.map((item) => `/future/${item.id}` as const),
  "/culture",
  "/updates",
  "/contact",
  "/privacy",
  "/terms",
] as const;
