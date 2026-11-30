# 02 — Laravel feature parity

**Source of truth:** `origina-laravel` at `c028a69`, read from `app/Models`, `app/Services`,
`app/Http/Controllers`, `routes/{web,platform,api}.php`,
`database/migrations/2026_09_30_000001_create_platform_tables.php`, and `docs/{COMMERCE,
TRACEABILITY,SECURITY_MODEL}.md`.

Rules below were read out of the service classes, not out of the documentation, because the services
are what actually executes.

---

## 1. Business rules extracted from Laravel source

These are requirements, not implementation details. They carry over regardless of language.

### Money

- Currency is **TZS**, stored as **whole shillings in unsigned integer columns**. Never floating
  point. `site_metrics.value` in `origina-next` is `doublePrecision`; that pattern must not reach
  money.
- Maximum product price **100,000,000 TZS**. Maximum quantity per line **99**. Maximum **50
  distinct products** per checkout.
- Client-submitted totals are ignored. Subtotal, delivery fee and total are recomputed server side
  inside the transaction.
- `order_items` store `name`, `sku` and `unit_price` as **snapshots**. Later product edits never
  rewrite commercial history.

### Checkout concurrency (`app/Services/Checkout.php`)

The whole placement runs in a transaction with **3 retries**, and in this order:

1. `User::lockForUpdate()` on the buying customer — serialises retries of that customer's
   idempotency key.
2. Look up `orders.checkout_key`; if a row exists, assert ownership and **return the existing
   order** rather than creating a second one. This is the idempotency guarantee.
3. Validate cart size (1–50).
4. **`ksort($cart)`** — then lock each product with `lockForUpdate()` in ascending id order. Sorted
   lock acquisition is what prevents deadlock between simultaneous checkouts.
5. Per line, re-check `published`, `1 <= quantity <= 99` and `stock >= quantity`, then
   `decrement('stock')`.
6. Create order and items, write an `order.placed` audit record.
7. `DB::afterCommit()` sends the notification inside a `try/catch` that reports but swallows —
   **a notification failure never rolls back a valid order.**

### Order lifecycle (`app/Services/OrderWorkflow.php`)

```
pending    -> confirmed | cancelled
confirmed  -> processing
processing -> shipped
shipped    -> delivered
delivered  -> (terminal)
cancelled  -> (terminal)
```

Guards enforced in the domain service, not the controller:

- `confirmed` requires `payment_status === 'paid'`.
- `cancelled` is **refused when already paid** — a paid cancellation needs a reconciled refund.
- `shipped` requires a non-blank dispatch/tracking reference, trimmed, max 150 chars.
- Cancellation restores stock by iterating items `orderBy('product_id')` and incrementing each
  product under `lockForUpdate()` — again sorted, again deadlock-safe.
- `payment_reference` is **unique**, trimmed, non-blank, max 150 chars; a paid or cancelled order
  cannot receive a second confirmation.

### Payments

There is **no live gateway**. `App\Contracts\Payments\PaymentGateway` has two implementations:
`DisabledPaymentGateway` (default, `ready() === false`) and `StripePaymentGateway`, which reports
`ready()` only when secret, webhook secret and a positive minor-unit multiplier are all configured.
Production flow today is: place an unpaid order, pay out of band under published instructions, an
administrator reconciles and records the unique receipt reference.

`COMMERCE_CHECKOUT_ENABLED=false` stops order placement while still allowing catalogue discovery.
Catalogue visibility and checkout availability are deliberately separate switches.

### Traceability (`app/Services/Traceability.php`, `docs/TRACEABILITY.md`)

- Batch lifecycle `draft -> quality_review -> released`. Units may be generated **only in draft**.
  Release **rejects an expired batch**.
- Units start `created` and become `active` on release unless revoked. Revocation is permanent.
- Verification token is **256-bit** (`random_bytes(32)`), stored in a `verification_token(64)`
  unique column and hidden from ordinary serialization.
- Public URL `/verify/{64-hex}`, throttled, `noindex`, `no-store`.
- A positive result requires an **active unit in a released, non-expired batch**. Unknown, inactive,
  revoked and expired codes all share one conservative invalid response.
- Repeated scans raise a **visible caution, never an automatic fraud accusation**. The page states
  that a matching code cannot certify physical contents.
- Scans store a **keyed daily visitor hash** only — no raw IP, user agent or location. Records are
  pruned after **90 days**, so scan counts cover retained records, not lifetime scans.
- Manufacturing records **do not** change commercial inventory automatically. Saleable stock is
  reconciled separately — serials are not stock.

---

## 2. Parity matrix

Priority: **P0** blocks a working commerce vertical · **P1** needed for launch · **P2** valuable
after launch · **P3** deferred.

| Feature | Laravel implementation | Next.js implementation | Gap | Proposed improvement | Priority | Acceptance criteria |
|---|---|---|---|---|---|---|
| Institutional pages | Blade views, `PublicPageController` | 27 App Router routes, typed content modules | **None** — ported | Editorial redesign only; no content change | P1 | Copy matches source claim for claim; lint and build pass |
| Publication index | `/updates` | `/updates` | None | Cache with tag revalidation instead of `force-dynamic` | P1 | Archive served from cache; publish invalidates within one request |
| Publication detail | `/updates/{slug}` | **Missing** | **Full** | Add `/updates/[slug]` with per-article metadata, `Article` JSON-LD, sitemap entry | P1 | Each published item has a canonical URL and appears in the sitemap |
| Enquiries capture | `/enquire`, throttled, honeypot, consent timestamp | `/contact` server action, honeypot, IP rate limit, reference | Near parity; no stored consent timestamp | Record explicit consent time; unify enquiry categories | P2 | Submission persists a consent timestamp; throttle verified by test |
| Enquiries admin | list, status patch | list, filter, search, detail, status, priority, assignment, notes | **Next.js is ahead** | Add FK on `assigned_to`; keep internal notes private | P2 | `assigned_to` references `users.id`; notes never appear in any public response |
| Staff auth | session, throttle, 2FA-less | iron-session, bcrypt, reset, optional email 2FA, audit | **Next.js is ahead** | Keep; add session revocation and re-auth for sensitive acts | P1 | Deactivation invalidates existing sessions immediately |
| Customer identity | register, login, email verification, profile, deactivation | **Missing** | **Full** | Separate customer identity from staff authorization; same user table, distinct role and session | P0 | A customer can register, verify, sign in and edit their profile; no customer can reach `/admin` |
| Product catalogue | `products` table, `ShopController` | **Missing** | **Full** | `products` + `product_media` + division relation; publication states beyond a single boolean | P0 | Catalogue reads from the database; drafts never render publicly |
| Shop listing | `/shop` with name search and division filter | **Missing** | **Full** | Editorial shop landing, URL-based filter state, honest empty state | P0 | Filters are shareable and restorable from the URL; zero approved products renders a brand-led page, never a fabricated one |
| Product detail | `/shop/{slug}`: description, ingredients, usage, evidence note | **Missing** | **Full** | Gallery, structured supplementary sections, delivery and returns, verification explainer, related products | P0 | Every field present in Laravel is rendered or explicitly marked unavailable |
| Publication states | single `published` boolean | **Missing** | **Full** | `draft / published-available / published-unavailable / coming-soon / enquiry-only / archived` | P1 | An unavailable product cannot be added to a bag; a draft 404s publicly |
| Cart | server session cart, add/update, max 50 | **Missing** | **Full** | Persistent bag across sessions, drawer plus full page, stale-item handling | P0 | Bag survives sign-in and reload; removed or unpublished items are reported, not silently dropped |
| Checkout | **requires registration and email verification** | **Missing** | **Full** | Add **secure guest checkout** alongside authenticated checkout | P0 | A guest completes an order without creating an account; Baymard records 18% abandonment from forced account creation |
| Order placement | transactional, idempotent via `checkout_key`, sorted product locks | **Missing** | **Full** | Port rule for rule; Postgres `SELECT … FOR UPDATE` in ascending id order | P0 | Concurrent checkout test cannot oversell; a repeated `checkout_key` returns the first order |
| Delivery | one flat `COMMERCE_SHIPPING_FEE` | **Missing** | **Full** | Configurable zones and rates, still simple; no carrier API | P1 | Delivery cost is visible before placement; unsupported areas are refused with an explanation |
| Order lifecycle | 5 states, guards in domain service | **Missing** | **Full** | Port exactly; track payment and fulfillment independently of order state | P0 | Illegal transitions are refused in the service, not only the UI |
| Manual payment reconciliation | unique receipt reference, audited | **Missing** | **Full** | Port; restrict to authorised roles | P1 | A duplicate receipt reference is rejected; every confirmation is audited |
| Online payments | `PaymentGateway` contract, Stripe adapter, disabled by default | **Missing** | **Full** | Port the provider-independent boundary; research Tanzanian mobile money | P2 | Order is never marked paid from a browser redirect; webhooks are signature-verified and idempotent |
| Inventory | single `products.stock` column, decrement/increment | **Missing** | **Full** | Add movement ledger and reservations; stop relying on an absolute editable number | P1 | Every change writes a movement row with type, reason, actor and timestamp; ledger reconciles to the level |
| Customer orders | history, detail, owner-scoped, cancel | **Missing** | **Full** | Account area plus secure guest order access via scoped expiring credential | P0 | Another customer's order id returns 404; guest access needs more than an order number |
| Manufacturing batches | create, quality review, release, expiry guard | **Missing** | **Full** | Port lifecycle and guards | P2 | An expired batch cannot be released; units generate only in draft |
| Serialized units | 256-bit tokens, serials, revocation | **Missing** | **Full** | Port; never serialise the token in ordinary responses | P2 | Token never appears in a product or unit payload, log or analytics event |
| QR labels | CSV export, per-unit SVG label, audited, `no-store` | **Missing** | **Full** | Port with role restriction and audit | P2 | Export and label access are audited and restricted |
| Public verification | `/verify/{64-hex}`, throttled, `noindex`, `no-store` | **Missing** | **Full** | Port; keep the honest limitation wording | P2 | Invalid and revoked share one response; the page states a code cannot certify contents |
| Audit logging | `audit_logs` with action, subject, JSON changes | `audit_log` with unstructured `context` text | **Partial** | Structured subject type, subject id and JSON change payload | P1 | Every sensitive mutation writes actor, action, subject and safe metadata |
| Versioned API | `/api/v1` with bearer tokens, OpenAPI document, contract tests | **Missing** | **Full** | Port only endpoints with a real consumer; do not expose every internal operation | P3 | Documented endpoints match behaviour under a contract test |
| Notifications | Laravel notifications, `afterCommit` | Resend on enquiry only | **Partial** | Persistent outbox with attempts, retry and admin visibility | P1 | Failure never rolls back an order; retry is idempotent |
| Object storage | public disk, MIME and size checks, SVG rejected, renamed files | **Missing** | **Full** | Durable external storage — **never** the Vercel filesystem | P1 | Uploads validated, renamed, size-capped; SVG rejected |
| CSP / HSTS | production CSP, HSTS, COOP/CORP | headers only, **no CSP** | **Partial** | Add CSP and HSTS before any payment or verification surface | P1 | CSP present in production; no inline script violations |
| Automated tests | 12 feature files incl. concurrency and contract | **None** | **Full** | Unit, DB integration and browser E2E | P0 | Checkout concurrency, lifecycle guards and authorization are covered |
| Roles | `customer` / `admin` | `owner` / `admin` / `editor` | **Divergent** | Reconcile into one model that separates customer identity from staff authorization | P1 | Server-enforced on every sensitive action; hiding a button is not authorization |

---

## 3. Deliberate divergences from Laravel

These are improvements the brief asks for, recorded so they are not mistaken for parity failures.

| Divergence | Reason |
|---|---|
| **Guest checkout** added | Laravel forces registration plus email verification before checkout. Baymard's abandonment research attributes 18% of non-browsing abandonment to forced account creation and 17% to overlong checkout. Identity verification stays required for *account access*, not for buying. |
| **Inventory movement ledger** replaces a single editable `stock` integer | An absolute number cannot be audited or reconciled, and gives no history. |
| **Richer publication states** replace one boolean | "Coming soon", "enquiry only" and "published but unavailable" are real ORIGINA states that a boolean cannot express, and the brief requires unavailable products not be purchasable. |
| **Delivery zones** replace one flat fee | Still deliberately simple — no carrier integration — but a single national fee cannot express an approved delivery area. |
| **Notification outbox** replaces fire-and-forget | Vercel's serverless model has no durable in-process queue; `afterCommit` has no equivalent. |
| **Structured audit changes** replace a text context column | Needed for a searchable audit view. |
| **Durable object storage** replaces the public disk | The Vercel deployment filesystem is not writable at runtime. |

---

## 4. Intentionally not ported

| Laravel feature | Decision | Reason |
|---|---|---|
| `personal_access_tokens` (Sanctum) | **Defer** (P3) | No identified API consumer yet. Browser-session credentials must never be exposed as API tokens, so this needs its own design when a consumer exists. |
| `/admin/api-docs` and `/admin/openapi.json` | **Defer** with the API | Documentation for endpoints that do not yet exist. |
| Laravel scheduler for scan pruning and token expiry | **Replace** | Becomes an authenticated, idempotent scheduled route handler. Vercel has no always-on scheduler process. |
| Stripe adapter as written | **Re-implement behind the same contract** | The contract boundary ports; the Laravel HTTP client code does not. Provider selection for Tanzania is an open business decision. |

---

## 5. Open business decisions blocking commerce

Engineering can build and test every workflow above against fixtures without these. None can be
decided inside the repository.

1. **Approved products, prices and availability.** No production seed may create saleable records,
   and nothing may be invented. Until approved records exist, the shop ships with an intentional
   brand-led empty state.
2. **Payment provider for Tanzania** (mobile money and/or card), plus credentials. The integration
   boundary can be built and sandbox-tested; activation cannot.
3. **Approved delivery areas and rates.**
4. **Published payment instructions** for the manual reconciliation flow — account details must not
   be published until the business owner verifies them.
5. **Commercial, shipping and returns policies.** These must not be fabricated.
6. **Whether commerce launches at all**, and in what order relative to the institutional redesign.
