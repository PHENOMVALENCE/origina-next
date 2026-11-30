# Roadmap

Phased plan for the migration off the PHP site. Check `docs/PROGRESS.md` for current status —
this file describes the plan, not day-to-day state.

> **Current focus (from 2026-08-20): Phase 6 — institutional design quality.**
> The migration is functionally complete and the backend is built and parked. Active work is on the
> public site's design: how it looks, feels, and presents information. See `docs/DESIGN.md` for the
> standard and Phase 6 below for what remains.

> **⚠️ Scope change (2026-11-30).** This file's scope is now the **institutional site only**.
> `origina-next` has been rescoped as the successor to both the PHP site *and*
> `origina-laravel`, which adds the entire commercial platform — catalogue, cart, checkout,
> orders, payments, inventory, fulfillment, customer accounts, manufacturing and serialized
> QR verification. None of that exists here today.
>
> The phased plan for the platform lives in
> [`docs/redevelopment/04-implementation-roadmap.md`](redevelopment/04-implementation-roadmap.md),
> which also records how the two documents are reconciled. Phase 6 below remains valid and its
> open items remain real. Note that "the backend is built and parked" refers to the
> *institutional* backend (enquiries, publications, users, analytics, audit) — it does **not**
> mean a commerce backend exists.
>
> Start with [`docs/redevelopment/01-current-state-audit.md`](redevelopment/01-current-state-audit.md).

## Phase 1 — Foundation ✅ complete

- Scaffold (Next.js 16, TypeScript, Tailwind v4, ESLint)
- Design tokens ported from the PHP site's brand CSS
- Shared layout: `SiteHeader` (mega-menu + mobile nav), `SiteFooter`, `navigation.ts`
- Homepage — full content port, establishing the page-building pattern

## Phase 2 — Public pages ✅ complete

All public routes ported from the corresponding PHP files in the `origina` repo.

**Institution** — ✅
- `/about`, `/founder`, `/africa`, `/biology-first`

**Science** — ✅
- `/science`, `/labs`, `/science/evidence`, `/science/regulatory`, `/science/quality`,
  `/science/responsible-science`, `/intellectual-property`

**Divisions** — ✅
- `/divisions`, `/divisions/b-melanox`, `/divisions/bettyworld`, `/divisions/bvalence`,
  `/divisions/divine`, `/divisions/novia`, `/divisions/skin-safari`

**Culture, updates, future & legal** — ✅
- `/culture`, `/updates`, `/future`, `/privacy`, `/terms`

**Contact** — ✅
- `/contact` — directory grid, enquiry form with Postgres persistence

Shared UI extracted into `src/components/` as patterns repeated across pages.

## Phase 2b — Design system & UI polish ✅ complete

Institutional presentation layer applied site-wide (PR [#5](https://github.com/PHENOMVALENCE/origina-next/pull/5)):

- [x] Design system tokens and component classes in `globals.css`
- [x] UI primitives (`Button`, `Eyebrow`, `TextLink`, `LeadCopy`)
- [x] Consistent `PageHero`, `Section`, `PageCta`, `QuoteBand` patterns on all public pages
- [x] Branded 404 page

**Editorial photography** (PR [#6](https://github.com/PHENOMVALENCE/origina-next/pull/6)) — ✅ done, pending merge:

- [x] Central image registry (`src/lib/content/images.ts`)
- [x] `EditorialImage`, `ImageBreak`, `DivisionCard` components
- [x] Hero portraits on inner pages; cinematic breaks; photo division grid on homepage

Admin UI styling remains functional but not restyled — lower priority.

## Phase 3 — Backend (contact form + persistence) ✅ complete (deploy pending)

- [x] Drizzle schema for `enquiries` (mirrors PHP SQLite schema)
- [x] Contact form Server Action — validation, honeypot, IP rate limiting, reference generation
- [x] Optional Resend email notification via `ORIGINA_NOTIFY_EMAIL` + `RESEND_API_KEY`
- [ ] Provision production Postgres (Neon or Vercel Postgres) — **human step**
- [ ] Run migrations against production database before cutover — **human step**

## Phase 4 — Admin CMS ✅ mostly complete

Recreates the PHP site's `admin/` feature set against Postgres:

- [x] Auth — iron-session cookies, owner setup, login/logout, bcrypt passwords, audit events
- [x] Enquiries inbox — list/filter/search, detail view, status/priority/assignment workflow
- [x] Publications CRUD (`/updates` archive equivalent)
- [x] Users/roles management
- ❎ Site content / homepage editorial — **dropped, not a parity gap.** The PHP source has
  `admin/content.php`, `admin/content-edit.php`, and `admin/homepage.php`, but `content_all()` and
  `site_setting()` in `includes/bootstrap.php` are **never called by any public PHP page** — the
  public site is fully static. Those screens edit `content` and `site_settings` rows that nothing
  renders. Porting them would recreate a dead feature.
- [x] Analytics (page views, load/LCP timing — lightweight, no third-party tracker)
- [x] Audit log viewer
- [x] Password reset + optional email 2FA (`ORIGINA_REQUIRE_2FA=1`)

## Phase 5 — Cutover ⬜ in progress

- [x] CI workflow (lint + build on push/PR)
- [x] Production security headers and legacy URL redirects
- [x] SEO infrastructure (sitemap, robots, OG, JSON-LD)
- [ ] Full Lighthouse/accessibility pass across all routes
- [ ] Side-by-side content parity check against the live PHP site
- [ ] Point production hosting/DNS at the Next.js deployment — **human step**
- [ ] Archive the PHP repo (stop deploying it) rather than deleting it

## Phase 6 — Institutional design quality 🟨 in progress

The site must read as a research institution. `docs/DESIGN.md` is the standard; this is the backlog
against it.

**Done (2026-08-20):**

- [x] Two-layer brand architecture — light institution / dark division, resolved in `src/lib/layer.ts`
- [x] Typography scale — 17px body, 11px interface floor, 30 sub-11px instances corrected
- [x] Full-bleed flat institutional header (replaced floating rounded pill)
- [x] Squared radius site-wide; hairline rules replacing shadows
- [x] `PageHero`, `PageCta`, `Section`, `Quote`, `InstitutionMap`, `StatusBadge`, `EnquiryForm`,
      `SiteFooter` reworked to the institutional register
- [x] Reading measure (`--measure`) applied to text columns
- [x] `SectionNav` — sticky in-page section navigation

**Done (2026-08-22):**

- [x] Homepage hero rebuilt as a full-bleed, auto-rotating photograph carousel (was a static
      48/52 split panel) — verified in-browser at desktop and mobile widths
- [x] Crimson-on-noir contrast fixed in the last two places it remained: the homepage's unnamed-
      division eyebrow, and a `ContentStatus` `dark` variant for badges on dark panels

**Done (2026-08-22, design-system discipline pass — Phase 1 of a 90-section master redesign
brief; see `docs/PROGRESS.md` for the full audit findings behind each item):**

- [x] Unified two coexisting tone/variant naming systems (`Section`'s `ivory/cream/oxblood`, 44
      call sites; `PageHero`'s `gradient/default`, 18 call sites) onto their canonical names and
      deleted the aliases
- [x] Fixed real WCAG AA contrast failures found via computed contrast ratios: `--color-stone` on
      light grounds (breadcrumbs on ~19 routes, enquiry-form help text, a future-page footnote) —
      added the AA-safe `--color-stone-deep` pairing
- [x] Consolidated one-off hex colors in `EnquiryForm`/`future/page.tsx` into named tokens; gave
      the light-mode nav dropdown shadow its own token (`--shadow-panel`, distinct from
      `--shadow-nav`); documented the sitewide z-index scale as a comment block
- [x] `ProcessPathway` groups the 13-stage development framework into four labelled phases
      (Discovery/Development/Validation/Translation) instead of one flat grid
- [x] Extracted `Breadcrumbs` from `PageHero`; nested routes (`/science/*`, `/divisions/*`,
      `/future/[id]`) now show a real "Home / Section / Page" trail
- [x] Mobile menu capped at `sm:max-w-sm` so 768–1023px tablets get a deliberately-sized menu
      instead of a stretched phone layout; close button bumped to the 44px touch-target minimum
- [x] Squared remaining unjustified `rounded-sm` instances; reused `.section-title-light`/
      `.lead-serif-light` instead of re-typed arbitrary sizes in `SiteFooter`/`InstitutionMap`

**Outstanding:**

- [ ] Verify `SectionNav` scroll tracking in a real browser (preview pane runs hidden, so scroll
      events never fire — logic verified by direct evaluation only)
- [ ] Roll `SectionNav` out to remaining long pages (`/science`, `/evidence`, `/culture`, `/future`,
      `/divisions/b-melanox`)
- [ ] Populate `PageHero meta` provenance lines ("Reviewed August 2026") across institutional pages
- [ ] Apply `Section index` ordinals consistently (several pages still carry the ordinal inside the
      eyebrow string, e.g. `"02 · 03 · Purpose"` on `/about` — which is also a content bug)
- [ ] Footnote / reference apparatus for scientific pages (`.footnote` exists, unused)
- [ ] Full Lighthouse + accessibility audit across all routes
- [ ] Review division pages for gold-layer consistency after the split
- [x] Audit other `ContentStatus` / `StatusBadge` usages on dark grounds for the crimson-on-noir
      contrast problem — `dark` variant added and applied via `DivisionCard` and `/future`
      (2026-08-30)
- [x] Adopt the client ORIGINA palette as the authoritative colour system; retire crimson as the
      institutional default accent; add the `--color-brand-*` semantic role layer (2026-08-30)
- [ ] **Blocked on client:** obtain the ~21 division hex values as text. The supplied palette board
      is 554px wide and its hex labels are unreadable, so current division values are
      approximations. See root `DESIGN.md` §4.4
- [ ] **Client decision:** display-heading crimson (`Beginning in Africa. / Serving the world.`) —
      keep as editorial emphasis, or move to Origina Noir / Warm Graphite
- [ ] **Client decision:** confirm Antiqued Stone `#9a8e80` may be substituted with `stone-deep`
      `#6f6459` for light-ground metadata (Stone is only ~3.1:1 on paper)
- [ ] Visually elevate the thin/stub routes with the existing editorial template — no new copy,
      just better use of what's there: `/divisions/bvalence`, `/divisions/skin-safari`,
      `/intellectual-property`, `/platforms`, `/science/quality`, `/science/responsible-science`,
      `/terms`
- [ ] Full 12-breakpoint responsive QA sweep (320–1920px) and cross-browser QA (Safari especially)
- [ ] Structured data beyond the sitewide `Organization` JSON-LD — `BreadcrumbList` on nested
      routes, `Person` on `/founder`
- [ ] Per-page Open Graph images — every route currently shares one social image
      (`founder-07.jpeg`) via `getSocialImageUrl()`
- [ ] Admin app design-system alignment — `admin.css`/`enquiries.css` duplicate the palette with
      hardcoded hex values and violate the radius-0 rule (`50%`, `99px`, `1rem`). Flagged, not
      touched: the backend is parked, this brief only ever said "institutional website"
- [ ] Admin UI restyle — still functional-only, lowest priority

## Explicitly out of scope for now

- MDX/headless CMS for content (typed data modules are enough at this page count)
- i18n/localization
- Admin UI visual redesign (functional parity achieved)
- Any new functionality beyond what the PHP site already has — this is a migration, not a
  scope expansion
