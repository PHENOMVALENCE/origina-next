# 01 — Current state audit

**Audited:** 2026-11-30 · **Branch:** `codex/redevelopment-audit`, cut from `origin/main` (`d28a3b0`)

**Method:** direct inspection of source, schema, migrations, routes and assets across all three
repositories, plus an executed `npm run lint` and `npm run build`. Status claims in `README.md`,
`docs/ROADMAP.md` and `docs/PROGRESS.md` were treated as hypotheses and checked against code. Where
they disagree with the code, this document records the code.

---

## 1. Verified stack

| Concern | Actual |
|---|---|
| Framework | Next.js **16.3.1**, App Router, Turbopack by default |
| React | 19.2.8 |
| Language | TypeScript 5 (strict), ESLint 9 flat config (`eslint-config-next` 16.3.1) |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss`; one 990-line `src/app/globals.css` |
| Database | PostgreSQL via `postgres` 3.4.9 + Drizzle ORM 0.45.2; `drizzle-kit` 0.31.10 |
| Sessions | `iron-session` 8.0.4, cookie `origina_admin`, `httpOnly`, `sameSite: lax` |
| Passwords | `bcryptjs` 3.0.3 |
| Hosting | Vercel; automatic Git deployments **disabled** (`d28a3b0`) |
| Tests | **None.** No runner, no config, no test file anywhere in the repository. |

### Next.js 16 constraints that bind all new work

Read from the bundled docs in `node_modules/next/dist/docs/`, not from memory:

- Middleware is now **`proxy.ts`** (project root or `src/`), one file per project. `middleware.ts`
  is the deprecated convention.
- Request APIs are **async**: `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()`.
  The existing `getSession()` already awaits `cookies()` correctly.
- `forbidden()`, `unauthorized()`, `forbidden.js`, `unauthorized.js` and `authInterrupts` are
  **canary-only** in 16.3.1. New authorization code must not depend on them.
- Turbopack is the default for `dev` and `build`; `next lint` is removed in favour of the ESLint
  CLI. `package.json` is already correct on both counts.
- Minimum Node 20.9, TypeScript 5.1, Safari 16.4+.

---

## 2. Route inventory

### Public — 27 page files, 32 rendered paths

- **Institution:** `/` `/about` `/founder` `/africa` `/biology-first` `/culture`
  `/intellectual-property` `/platforms`
- **Science:** `/science` `/labs` `/science/evidence` `/science/quality` `/science/regulatory`
  `/science/responsible-science`
- **Divisions:** `/divisions` plus `/divisions/{b-melanox,bettyworld,bvalence,divine,novia,skin-safari}`
- **Future:** `/future` plus `/future/[id]` → 6 static paths
- **Other:** `/updates` `/contact` `/privacy` `/terms` `/robots.txt` `/sitemap.xml` `not-found`

Render modes confirmed from build output: institutional pages are static, `/future/[id]` is SSG,
`/contact` and `/updates` are dynamic.

### Admin — 16 routes

- **Auth:** `/admin/setup` `/admin/login` `/admin/verify` `/admin/forgot-password`
  `/admin/reset-password`
- **Dashboard:** `/admin` `/admin/analytics` `/admin/audit` `/admin/enquiries`
  `/admin/enquiries/[id]` `/admin/publications` `/admin/publications/new`
  `/admin/publications/[id]` `/admin/users` `/admin/users/new` `/admin/users/[id]`

### API — 1 route handler

`POST /api/metrics` only. There is **no versioned API**, no `/api/v1`, no OpenAPI document.

---

## 3. Database — 6 tables, 5 migrations

`src/db/schema.ts` defines `users`, `audit_log`, `publications`, `enquiries`, `auth_tokens` and
`site_metrics`. Migrations `0000_enquiries` through `0004_auth_tokens` live in `drizzle/`.

Roles are `owner | admin | editor`. **There is no customer role and no customer identity.** The only
authentication in the application is staff authentication for `/admin`.

There is no commerce, inventory, manufacturing, traceability, payment, fulfillment,
notification-outbox or settings table of any kind.

---

## 4. The central finding: commerce has no front end anywhere

| Capability | `origina` (PHP) | `origina-laravel` | `origina-next` |
|---|---|---|---|
| Institutional site | full | full | full, ported |
| Admin CMS | yes | yes | yes |
| Products / shop | **absent** | yes | **absent** |
| Cart / checkout / orders | **absent** | yes | **absent** |
| Customer accounts | **absent** | yes | **absent** |
| Manufacturing / QR verification | **absent** | yes | **absent** |
| Versioned API | **absent** | `/api/v1` | **absent** |

The PHP repository contains `css/products.css` and `img/products/` but **no shop, product, cart or
order page** — searched exhaustively. The commercial platform therefore has exactly one
implementation anywhere: `origina-laravel`. It is the sole source of truth for commerce business
rules, and `02-laravel-feature-parity.md` captures them.

This reframes the assignment. It is not the redesign of an existing shop. It is the **first
implementation** of ORIGINA commerce in the Next.js application, with Laravel as the specification.

---

## 5. Asset reality — the hardest constraint on the redesign

All three repositories carry the **identical 16 image files** (3.4 MB total):

| Group | Count | Files |
|---|---|---|
| Brand | 2 | `origina-logo.png`, `origina-mark.png` |
| Founder / community | 9 | `founder-01` … `founder-09.jpeg` |
| Product | 5 | `bmelanox-01,03,04,06,09.jpeg` |

**There is no:** laboratory photography, packaging photography, ingredient or texture macro,
Tanzania or Africa documentary photography, division-specific imagery, team or culture photography,
facility photography, or product photography for any division other than B-Melanox.

Consequences that must be designed around rather than wished away:

- `src/lib/content/images.ts` already reuses founder portraits as **division** imagery: `bvalence`
  maps to `founderImages.portraitClinical`, `novia` to `founderImages.lifestyle`, `skin-safari` to
  `founderImages.community`. The alt text is honest but attached to the wrong subject — a
  photograph of the founder is not a picture of a division.
- Every route shares one Open Graph image (`founder-07.jpeg`).
- A "cinematic full-width photography" direction cannot be delivered for six division pages out of
  nine portraits of one person.

A required-photography brief already exists at `docs/client-photography-requirements.md`. The
redesign must be composed to look deliberate at this asset count, with the shortfall documented
rather than filled by stock or generated imagery.

---

## 6. Defects and risks found in source

### 6.1 Publication detail pages do not exist — parity and SEO gap

`src/app/(site)/updates/page.tsx` renders every publication's full body inline inside a `<details>`
element. Laravel serves `/updates/{publication:slug}`. Consequences: no canonical URL per
publication, nothing to add to the sitemap, no per-article metadata or `Article` structured data, no
shareable link, and the entire archive body ships on one request. The `publications.slug` column is
`notNull().unique()` and currently used by no route.

### 6.2 Database failure is silently rendered as "no content"

Both `/updates` and the contact page follow this shape:

```ts
if (process.env.DATABASE_URL) {
  try { items = await listPublishedPublications(); } catch { items = []; }
}
```

A connection failure, a credential error and a genuinely empty archive are indistinguishable to both
the visitor and the operator. During an outage the page reports "The publication archive is being
prepared." This needs a real error boundary and an operator-visible signal.

### 6.3 `export const dynamic = "force-dynamic"` on `/updates`

A publication archive that changes a few times a month is re-rendered on every request. It should be
cached with tag-based revalidation on publish and unpublish.

### 6.4 Admin styling sits outside the design system — verified by count

| Check | `admin.css` | `enquiries.css` |
|---|---|---|
| Hardcoded hex literals | **35** | 10 |
| `var(--color-*)` references | **0** | — |
| Non-zero `border-radius` declarations | 9 (`50%`, `99px`, `1rem`, `1.2rem`) | 1 (`99px`) |

The admin area duplicates the palette by hand and violates the squared-radius rule the public site
follows. Any palette change silently desynchronises the admin.

### 6.5 No Content Security Policy

`next.config.ts` sets `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and
`Permissions-Policy`. Laravel additionally ships a production CSP, HSTS and cross-origin
opener/resource isolation. Those are absent here and become mandatory before any payment or
verification surface goes live.

### 6.6 No test suite at all

Laravel carries 12 feature test files covering order lifecycle integrity, database concurrency,
OpenAPI contract parity, production hardening and security headers — including a
`tests/Support/checkout-worker.php` harness for concurrent checkout. `origina-next` has nothing to
protect the business rules it is about to acquire.

### 6.7 Secondary items

- No `opengraph-image`; one shared social image sitewide.
- `audit_log.context` is a plain `text` column rather than structured JSON.
- `enquiries.assignedTo` is an `integer` with **no foreign key** to `users.id`.
- `site_metrics.value` is `doublePrecision`. Acceptable for timings; this pattern must never reach
  money.
- CI (`.github/workflows/ci.yml`) runs lint and build only.

---

## 7. Validation baseline (actually executed, 2026-11-30)

| Command | Result |
|---|---|
| `npm run lint` | **Pass** — no errors, no warnings |
| `npm run build` | **Pass** — all 32 paths rendered |

This is the baseline every subsequent phase must hold.

---

## 8. Classification summary

**Implemented and working.** 27 institutional routes; the two-layer brand system with its semantic
`--color-brand-*` role layer; shared editorial components; enquiry capture with validation,
honeypot and rate limiting; staff auth with bcrypt, iron-session, password reset and optional email
2FA; the enquiries workflow; publications CRUD; users and roles; the audit log viewer; first-party
analytics; sitemap, robots and `Organization` JSON-LD; security headers and legacy redirects.

**Partially implemented.** Publications (no detail route); analytics (collection only, no retention
policy); audit log (unstructured context); error handling (failures render as empty states).

**Missing entirely.** The whole commercial platform — catalogue, product media, cart, checkout,
orders, payments, inventory, fulfillment, customer identity and accounts, manufacturing, serialized
units, QR verification, notification outbox, settings, object storage, versioned API, CSP, and every
form of automated test.

**Hardcoded or mock.** All institutional copy lives in typed modules under `src/lib/content/`, which
is a deliberate and appropriate choice at this page count; `admin.css` hardcodes 35 colours;
division imagery is mapped to founder portraits.

**Blocked on the business, not on engineering.** Approved products, prices and availability; payment
provider and credentials; delivery areas and rates; commercial, shipping and returns policies; the
~21 division hex values (the supplied palette board is 554 px wide and its hex labels are
unreadable, so current division colours are approximations); production database provisioning and
DNS cutover.
