# 04 — Implementation roadmap

This supersedes `docs/ROADMAP.md` for everything commerce-related and resolves the contradiction
between the historical institutional-only direction and the new institutional-plus-commerce
direction.

---

## 1. The contradiction, resolved

`docs/ROADMAP.md` states: *"The migration is functionally complete and the backend is built and
parked. Active work is on the public site's design."* Its "Explicitly out of scope" section ends
with: *"Any new functionality beyond what the PHP site already has — this is a migration, not a
scope expansion."*

That was correct for its brief. It is no longer the brief.

**Resolution.** `origina-next` was scoped as a migration of the **PHP institutional site**, which has
no commerce. The new direction scopes it as the successor to **both** the PHP site *and*
`origina-laravel`, which does have commerce. "The backend is built and parked" refers to the
institutional backend — enquiries, publications, users, analytics, audit — and remains accurate.
It does not mean a commerce backend exists. None does.

`docs/ROADMAP.md` Phase 6 (institutional design quality) stays valid and its open items remain
real. Everything below is additive. The two documents are reconciled by scope: `ROADMAP.md` owns
the institutional site; this file owns the platform.

---

## 2. Honest assessment of scale

The assignment specifies roughly:

- ~25–30 new database tables with constraints, indexes and migrations
- ~35–45 new routes across shop, bag, checkout, account, verification and admin
- ~60 new or reworked components
- 12 domain modules with validation, authorization, services and tests
- A test suite from zero: unit, database integration, and 8 browser E2E workflows
- A full admin redesign
- Responsive audit at 10 breakpoints, WCAG 2.2 AA audit, performance and security reviews
- 14 documentation files

This is a multi-month programme of work, not a single sitting. Stating that plainly is part of
delivering it: a plan that implies otherwise would produce half-built interfaces, which the brief
explicitly forbids ("Every visible action must either work end to end or be explicitly
unavailable"). The sequencing below is therefore organised around **complete vertical slices** —
each phase ends with something that works end to end — rather than around horizontal layers that
each leave the product non-functional.

---

## 3. Sequencing principles

1. **Vertical slices over layers.** Finish catalogue (schema → service → public page → admin CRUD)
   before starting cart. A half-built catalogue blocks nothing; a half-built everything blocks
   everything.
2. **Nothing blocked on the business blocks engineering.** Every workflow is built and tested
   against fixtures. Activation is a separate, documented step.
3. **Validation gate every phase.** `npm run lint` and `npm run build` must pass, plus that
   phase's tests. Current baseline: both pass (2026-11-30).
4. **Tests arrive with the rules they protect**, not in a phase at the end. Checkout concurrency is
   untestable retroactively.
5. **Small reviewable commits on `codex/*` branches**, one logical change each, PR into `main`,
   never self-merged.

---

## 4. Phases

### Phase 0 — Audit and baseline ✅ complete (2026-11-30)

- [x] All three repositories inspected at source level
- [x] Design research conducted and provenance recorded
- [x] Validation baseline executed and recorded (lint pass, build pass, 32 paths)
- [x] `01-current-state-audit.md`, `02-laravel-feature-parity.md`, `03-design-direction.md`, this file
- [ ] Baseline screenshots at desktop and mobile — deferred to Phase 1, where they become
      before/after pairs with something to compare against

### Phase 1 — Design foundation 🟨 mostly complete (2026-11-30)

No commerce, no new routes. Pure foundation, and it unblocks every later phase.

- [x] Convert the stepped type scale to `clamp()`, preserving agreed endpoints (§5.1 of doc 03) —
      verified in-browser at 320/430/768/1440px; endpoints unchanged
- [x] Add status, commerce, motion and grid tokens to the `--color-brand-*` role layer
- [x] Bring `admin.css` and `enquiries.css` onto the role layer — 45 hex literals and 10 radius
      violations removed. Also fixed **10 font sizes below the 11px floor, the smallest at 6.7px**,
      which the original audit had not caught.
- [x] Stop mapping founder portraits to `bvalence`, `novia`, `skin-safari` in `images.ts` — six
      entries removed; `DivisionCard` renders a typographic plate instead
- [~] **Partial.** Shared component set. Built and in use: `TextField`, `TextAreaField`,
      `SelectField`, `StateBanner`, all adopted by `EnquiryForm`. CSS foundations exist for
      checkbox, radio, quantity stepper, dialog, drawer, product grid, empty/loading/error states;
      their React components are deliberately **not** built yet, because a component with no
      consumer is a disconnected interface. They land with their first use in Phases 3–4.
- [x] Introduce a test runner and the first unit tests — Vitest, 53 tests across 5 files, wired
      into CI. Each design-system guard was verified by injecting the violation it checks for.
- [ ] Capture baseline screenshots

**Unplanned, done anyway:** `npm audit` surfaced **5 critical advisories** against Next.js 16.3.1,
including unauthenticated RCE on Windows-hosted servers and in the Image Optimization API. Patched
to 16.4.6 (non-breaking) and ran the safe `npm audit fix`. Totals went from 16 vulnerabilities
(1 critical, 4 high, 11 moderate) to **4 moderate, 0 high, 0 critical**. The 4 remaining are
dev-only (`drizzle-kit`) and need a breaking change, so they are deferred to Phase 8.

**Not blocked. Highest value per unit of effort.** It is also the only phase that improves the
institutional site whether or not commerce ever launches.

### Phase 2 — Institutional frontend 🟨 correctness done, design deferred (2026-12-06)

> **Sequencing change (2026-12-06), at the owner's direction:** finish the platform
> implementation before any UI/UX work. Phase 2's *correctness* items are done; its *design* items
> (homepage recomposition, navigation simplification, thin-route elevation) are deferred until
> after Phases 3–7. They are design decisions, not defects, and they would be re-opened by the
> commerce work anyway — the navigation cannot be settled before it is known whether a Shop entry
> exists.

- [x] `/updates/[slug]` detail route with per-article metadata, `Article` JSON-LD, sitemap entries
- [x] Replace silent `catch { items = [] }` with real error boundaries and an operator signal —
      verified in production mode both ways: no `DATABASE_URL` → 200 with an honest notice;
      `DATABASE_URL` set but unreachable → 500 and the error boundary
- [x] Cache `/updates` with tag revalidation instead of `force-dynamic`
- [ ] **Deferred.** Homepage recomposition against doc 03; simplify nav to four top-level items
      with redirects
- [x] `BreadcrumbList` on nested routes, `Person` on `/founder` — per-page Open Graph images
      remain outstanding, with the photography shortfall in `01-current-state-audit.md` §5
- [ ] **Deferred.** Elevate the thin routes (`/divisions/bvalence`, `/divisions/skin-safari`,
      `/intellectual-property`, `/platforms`, `/science/quality`,
      `/science/responsible-science`, `/terms`) typographically — no new copy
- [ ] **Deferred.** Clear the remaining `docs/ROADMAP.md` Phase 6 items (`PageHero meta`, footnote
      apparatus, `SectionNav` rollout). The section-ordinal bug is fixed: `/about` ran 01, 02, 04,
      05, 06, 07 with no 03.
- [x] Branded error, unavailable and maintenance pages

**Unplanned, found and fixed:**

- **The publication save action swallowed its own redirect.** `redirect()` works by throwing
  `NEXT_REDIRECT`, and the call sat inside a `try/catch`, so saving a publication returned
  `{ error: "NEXT_REDIRECT" }` and never navigated. Next's own docs: "redirect throws an error so
  it should be called outside the try block".
- **`/admin/setup` was prerendered**, so `userCount()` ran at build time. Its guard — does an owner
  already exist? — was answered once at build and frozen, which would leave an unrestricted setup
  route live after initialization. It also failed the whole build when `DATABASE_URL` was set but
  unreachable, and on Vercel that variable is present during the build.

### Phase 3 — Commerce foundation (first vertical slice)

- [ ] Schema: `products`, `product_media`, `divisions`, `collections`; money as integer TZS
- [ ] Publication states replacing the single boolean
- [ ] Catalogue domain module: validation, authorization, services, types, tests
- [ ] Durable object storage for product media — **never** the Vercel filesystem
- [ ] Admin product CRUD: draft, media upload and reorder, pricing, availability, preview,
      publish, unpublish, archive
- [ ] `/shop` and `/shop/[slug]` with URL-based filter state
- [ ] Honest empty state when no approved products exist

**End state: a real catalogue, administrable and publicly browsable, with zero fabricated records.**

### Phase 4 — Customer commerce

- [ ] Customer identity separated from staff authorization; registration, verification, login,
      recovery, profile, session management
- [ ] Persistent bag: drawer and full page, stale-item and price-change handling
- [ ] **Guest checkout** plus authenticated checkout, targeting 7–8 fields, Tanzanian address and
      phone conventions, total visible before placement
- [ ] Transactional, idempotent order placement — ported rule for rule from
      `02-laravel-feature-parity.md` §1
- [ ] Secure guest order access via scoped expiring credential, never a bare order number
- [ ] Customer account area and order history
- [ ] **Concurrency tests first**: oversell prevention, duplicate `checkout_key`, cancellation
      restoring stock exactly once

### Phase 5 — Operational commerce

- [ ] Inventory levels, movements ledger, reservations, reconciliation, release
- [ ] Order management: search, filter, detail, guarded transitions, internal notes, status history
- [ ] Manual payment reconciliation with unique receipt references and audit
- [ ] Provider-independent payment boundary — built and sandbox-tested, **not activated**
- [ ] Delivery zones, rates, shipments, dispatch references
- [ ] Notification outbox: queued, attempts, retries, admin visibility, idempotent
- [ ] Structured audit logging across every sensitive mutation

### Phase 6 — Manufacturing and traceability

- [ ] Batches, quality review, release with expiry guard
- [ ] Serialized units, 256-bit tokens never serialised in ordinary responses
- [ ] QR labels, per-unit and restricted bulk export, audited
- [ ] Public `/verify/{token}` — throttled, `noindex`, `no-store`, honest about what a code proves
- [ ] Explicit reconciliation between released units and saleable stock; serials are not stock

### Phase 7 — Administrative experience

- [ ] Dashboard on real metrics only — no fabricated charts
- [ ] Consistent tables (search, filter, sort, paginate, empty/loading/error states)
- [ ] Roles and permissions, server-enforced on every sensitive action
- [ ] Responsive admin: collapsing sidebar, mobile drawer, no horizontal page overflow

### Phase 8 — Quality and optimisation

- [ ] Responsive audit at 320/360/375/390/430/768/1024/1280/1440/1920 in a real browser
- [ ] WCAG 2.2 AA audit, automated plus manual keyboard and screen-reader checks
- [ ] Performance: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1
- [ ] Security review against the OWASP list in the brief; add CSP and HSTS
- [ ] Complete the E2E suite across all 8 workflows

### Phase 9 — Release preparation

- [ ] Migration verification, deployment configuration, scheduled jobs
- [ ] `.env.example` complete with placeholders only
- [ ] `COMMERCE.md`, `SECURITY.md`, `TESTING.md`, `API.md`, `DEPLOYMENT.md`,
      `PRODUCTION_CHECKLIST.md`, `ADMIN_HANDBOOK.md`, `TRACEABILITY.md`
- [ ] `05-data-migration-plan.md`, `06-visual-audit.md`, `07-final-implementation-report.md`
- [ ] Production checklist and remaining external dependencies

---

## 5. Recommended order of attack

If the whole programme cannot run at once, this is the priority:

1. **Phase 1** — unblocked, improves the site regardless of commerce, and every later phase depends
   on it.
2. **Phase 2** — closes real parity and SEO gaps (`/updates/[slug]`) and real defects (silent DB
   failure). Modest effort, immediate value.
3. **Phase 3** — the commerce keystone. Buildable today with no business input, because an empty
   catalogue is a legitimate state.
4. **Phase 4** — the point at which the business decisions in §6 start to bite.
5. **Phases 5–9** — in order; each depends on its predecessor.

Phase 6 (manufacturing and traceability) can run **in parallel** with 4–5 if capacity allows: it
touches no shared tables beyond `products` and is ORIGINA's genuine differentiator.

---

## 6. Blocked on the business, not on engineering

Repeated from `02-laravel-feature-parity.md` §5 because it determines when Phase 4 can complete:

1. Approved products, prices and availability
2. Payment provider for Tanzania (mobile money and/or card) plus credentials
3. Approved delivery areas and rates
4. Verified payment instructions for manual reconciliation
5. Commercial, shipping and returns policies
6. **Whether commerce launches at all**, and in what order relative to the institutional redesign

Also outstanding from `docs/ROADMAP.md`:

7. The ~21 division hex values as text (the supplied board is 554 px wide and unreadable)
8. Confirmation that `stone-deep #6f6459` may substitute Antiqued Stone for light-ground metadata
9. The display-heading crimson decision
10. Production Postgres provisioning and DNS cutover

Items 1–5 do not block building and testing any workflow against fixtures. They block
**activation**, and every one will be surfaced as an explicit documented step rather than a
simulated feature.

---

## 7. Standing rules

- No invented products, prices, claims, statistics, certifications, credentials, partnerships,
  testimonials, founder quotations or scientific evidence.
- No "clinically proven", "TBS/TMDA/TFDA approved", "patented" or "FDA approved" unless the source
  already states it with that exact status. `™` denotes trademark, not patent.
- No fabricated images of the founder, laboratory, facilities or products; no stock standing in for
  authentic photography. Gaps go to `docs/client-photography-requirements.md`.
- Planned divisions are never presented as operational.
- Money is integer TZS. Never floating point.
- Server-side authorization on every sensitive action. Hiding a button is not authorization.
- No order is marked paid without server-verified payment evidence.
- No mock payment is ever presented as a real transaction.
- Secrets in environment variables; never `NEXT_PUBLIC_`; never committed.
- No migration against a production database without verifying the target and obtaining
  authorization.
