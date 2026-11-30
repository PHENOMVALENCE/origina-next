# 03 — Design direction

**Creative direction:** science-led editorial luxury.

This document states the direction, the research it rests on, and the constraints that make some of
the brief's visual ambitions undeliverable until photography exists. It extends — it does not
replace — the existing standard in root `DESIGN.md` and `docs/DESIGN.md`.

---

## 1. Research actually conducted

Honesty about provenance matters more than a long bibliography, so each finding is marked with how
it was obtained.

### First-hand, 2026-11-30

**Baymard Institute — cart abandonment research** (read directly). Average documented cart
abandonment is **70.22%** across 50 studies (range 55–84%). Excluding the 42% who were "just
browsing", the reasons are:

| Reason | Share |
|---|---|
| Extra costs too high (shipping, tax, fees) | 40% |
| Delivery too slow | 20% |
| Didn't trust the site with card information | 19% |
| **Site wanted me to create an account** | **18%** |
| Too long / complicated checkout | 17% |
| Site had errors / crashed | 17% |
| Returns policy unsatisfactory | 13% |
| Couldn't see / calculate total up front | 12% |
| Not enough payment methods | 9% |

An ideal checkout is **12–14 form elements (7–8 actual fields)**; the average measured checkout
shows 23.48 elements (14.88 fields).

**Nécessaire** (read directly). A competent, conversion-led body-care storefront: every card
carries a star rating, a strikethrough price and an immediate "Add to Cart", and the landing page is
a stack of discount offers. This is the pattern ORIGINA must **not** copy — not on taste grounds
but on factual ones. ORIGINA has no approved ratings, no reviews and no approved promotional
pricing, and the brief forbids inventing any of them. Where Nécessaire leans on social proof,
ORIGINA has to lean on scientific provenance.

**Aesop** returned HTTP 403 to automated access. Not assessed first-hand; nothing in this document
rests on it.

### Established practice, not observed here

The remaining references in the brief (Le Labo, Augustinus Bader, Byredo, Buly 1803, Typology,
UNO Editorial and the five other supplied boards) inform the direction at the level of
well-documented editorial-commerce convention: single-composition heroes over carousels, product
photography on a consistent ratio, asymmetric editorial grids, type-led rather than
decoration-led hierarchy. These are applied below as principles. No third-party asset has been
downloaded or reused.

---

## 2. What the research changes about ORIGINA's design

Four of Baymard's top reasons are **design decisions, not business decisions**, and they settle
open questions in the brief:

1. **Guest checkout is mandatory, not optional.** 18% of non-browsing abandonment comes from forced
   account creation. Laravel currently requires registration *and* email verification before
   checkout. That is the single largest conversion defect being ported, and the brief is right to
   overrule it.
2. **The total, including delivery, appears before the payment step.** 40% abandon over extra costs
   and 12% because they could not see the total. The delivery fee must be visible in the bag, not
   revealed at step five.
3. **Target 7–8 real fields.** Tanzanian addressing helps here: no postal code and no mandatory
   formal street address means fewer fields honestly, not fewer fields by hiding them.
4. **Trust is carried by provenance, not badges.** 19% distrust card handling. ORIGINA's answer is
   its actual differentiator — serialized verification, batch records, named science — not security
   iconography.

---

## 3. The asset constraint governs the visual direction

**16 images exist in total:** 2 brand marks, 9 founder portraits, 5 B-Melanox product photographs.
There is no laboratory, packaging, texture, Africa, culture, facility or non-B-Melanox product
photography. See `01-current-state-audit.md` §5.

The brief asks for "cinematic full-width photography", "documentary photography", "laboratory
imagery", "product still-life", "image sequences" and per-division art direction. **Most of that
cannot be delivered from this library**, and the brief itself forbids the two shortcuts that would
appear to deliver it: generic stock, and generated images of the founder, laboratory or products.

So the direction must be one that looks deliberate at a low asset count. That is a real editorial
tradition, not a consolation:

- **Type as the primary image.** Large serif settings, generous measure, hairline rules and
  deliberate negative space carry the page. A page that is confidently typeset does not read as a
  page missing a photograph.
- **Few photographs, used large.** One full-bleed image per page, placed where it earns its
  position, beats six thumbnails.
- **Structural devices instead of filler imagery:** rules, section ordinals, indexed cards, data
  and diagram blocks (`ProcessPathway`, `EvidenceLadder`, `InstitutionMap` already exist and are the
  right instinct).
- **Honest substitution is forbidden.** `images.ts` currently maps founder portraits onto `bvalence`,
  `novia` and `skin-safari`. That must stop: those divisions get a typographic treatment until their
  own photography exists.
- **Every gap is logged, not filled.** `docs/client-photography-requirements.md` is the register.

---

## 4. Three registers, one institution

The existing two-layer system (light institution / dark division) is sound and stays. Commerce adds
a third register rather than a second brand.

| | Institutional | Commercial | Division |
|---|---|---|---|
| Ground | `brand-surface` `#fdfbf7` | `brand-surface` with `brand-surface-muted` product fields | `brand-ground` `#161210` |
| Accent | Origin Gold as **rule only** | Gold rule; price in `brand-text` | Gold, plus the division's own action colour |
| Type | Serif display, sans metadata | Same scale, tighter rhythm | Same scale |
| Primary action | Noir fill (`brand-action`) | Noir fill — the buy button is not special-cased | Division action via `[data-division]` |
| Photography | Documentary, where it exists | Product on a consistent ratio | Division-specific, where it exists |
| Device | Hairline rules, section ordinals | Rules and a consistent product grid | Gold hairlines on noir |

The commercial register is the institutional register at a different cadence — same tokens, same
type scale, same squared geometry. A shop page must be recognisably the same publisher as
`/science/evidence`. Shoppers should feel they are buying from the institution they just read about.

### Division themes are incomplete

`[data-division]` blocks exist for `bettyworld`, `b-melanox`, `novia` and `divine`. **`bvalence` and
`skin-safari` have none** and inherit institution defaults. Those two also have the thinnest content
and no photography. They should stay on the institutional register — consciously, and noted — rather
than receive invented colours. The ~21 client division hex values remain unreadable from the
supplied 554 px palette board; current division colours are approximations and are **blocked on the
client** (root `DESIGN.md` §4.4).

---

## 5. Design-system work the brief requires

### 5.1 Fluid typography — currently stepped, not fluid

The type scale uses fixed breakpoint steps:

```css
.display-title { @apply text-[2.6rem] sm:text-[3.5rem] lg:text-[5rem] xl:text-[5.75rem]; }
.section-title { @apply text-[2rem] sm:text-[2.75rem] lg:text-[3.35rem]; }
```

The brief asks for `clamp()`. Stepping means a 430 px phone and a 767 px tablet render identical
display type, and sizes jump at breakpoints. Converting to `clamp()` keeps the endpoints already
agreed and smooths everything between. Spacing already does this correctly
(`--section-y: clamp(4rem, 7vw, 8.5rem)`), so the pattern is established.

### 5.2 Tokens still to add

Backgrounds, foregrounds, brand accents, borders, muted text, actions and focus **exist** as the
`--color-brand-*` role layer and should be the model for the rest. Still missing:

- **Status roles** — success, warning, error, info. `--color-sage` exists; nothing else does, and
  commerce needs them for order and payment state.
- **Commerce roles** — price, availability, in-stock, low-stock, out-of-stock. These must not be
  colour-only (WCAG 1.4.1).
- **Fluid type scale tokens**, per §5.1.
- **Motion tokens.** `--transition-fast: 0.25s` and `--transition-med: 0.45s` exist; the brief's
  bands (120–200 ms feedback, 180–250 ms dropdowns, 250–350 ms drawers, 350–600 ms reveals) need
  named durations and easings.
- **Grid tokens** for the product grid and the asymmetric editorial grid.

### 5.3 Components to build

Existing primitives (`Button`, `Eyebrow`, `TextLink`, `ScientificLabel`, `Section`, `PageHero`,
`SplitSection`, `Breadcrumbs`, `StatusBadge`) are the right foundation. Commerce needs: form field,
select, checkbox, radio, quantity stepper, search, dialog, drawer, accordion, tabs, pagination,
toast, empty state, loading state, error state, product card, product gallery with zoom, price,
availability indicator, bag line item, order summary, admin table, confirmation dialog.

Every one must be keyboard-operable with managed focus. The brief's rule holds: no abstraction built
only to look architectural.

### 5.4 The admin is outside the system

`admin.css` carries **35 hardcoded hex values, zero `var(--color-*)` references** and 9 non-zero
`border-radius` declarations. It must consume the role layer like everything else. This is a
prerequisite for the admin redesign, not part of it.

---

## 6. Anti-patterns, with the ones that actually threaten this project marked

The brief lists 23 generic-AI patterns to eliminate. Most are already absent — the site uses
hairline rules over shadows and squared geometry throughout. The live risks are:

| Risk | Why it threatens *this* project |
|---|---|
| **Repetitive three-column feature grids** | The default move when photography is missing. It is exactly the move to avoid. |
| **Identical page hero structures** | 27 routes already share one `PageHero`. Variation must come from composition, not from a new hero per page. |
| **Excessive badges and eyebrows** | `.eyebrow` is on nearly every section; some pages carry the ordinal *inside* the eyebrow string (`"02 · 03 · Purpose"` on `/about` — a content bug, already logged). |
| **Artificial statistics** | An institutional site invites invented numbers. Nothing numeric ships without a source. |
| **Fake reviews, ratings, offers** | The Nécessaire pattern. ORIGINA has no approved ratings or promotions; product cards must not have a slot for them. |
| **Everything in a card** | Cards are the reflex when a section lacks an image. |

---

## 7. Motion

Restrained, CSS-first, no animation library until one is justified. Bands: 120–200 ms button
feedback, 180–250 ms dropdowns, 250–350 ms drawers, 350–600 ms editorial reveals, 400–600 ms image
hover. No scroll hijacking, no blocking intro, no parallax, no custom cursor, no perpetual motion.
`prefers-reduced-motion` respected, and all content reachable if JavaScript enhancement fails.

---

## 8. Accessibility is a design constraint, not a later pass

The current system already encodes real contrast work, and these decisions must be preserved:

- **Origin Gold `#b5924a` is a mark, never text on light.** 2.8:1 on paper fails AA and even the
  3:1 large-text floor. It is legitimate as a rule, as a fill behind dark text, or as an accent on
  noir (5.7:1).
- `--color-brand-accent-readable: #866a2a` (4.9:1 on paper) exists for accent *text* on light and
  is deliberately named so it is never confused with approved gold.
- `--color-stone-deep: #6f6459` replaces Antiqued Stone `#9a8e80` (~3.1:1) for light-ground
  metadata. **Pending client confirmation.**
- Focus indicators need 3:1 against adjacent colour (WCAG 2.2 1.4.11).

Target WCAG 2.2 AA. Commerce raises the stakes: an inaccessible checkout is a lost order, and state
must never be communicated by colour alone — stock, order and payment states all need text or an
icon alongside their colour.

---

## 9. Information architecture

The brief proposes Shop · Science · Our World · Journal. The current nav has **seven** top-level
items (Institution, Science, Platforms, Divisions, Evidence, Founder, Future) plus a Contact CTA —
too many, and it exposes institutional structure rather than visitor intent.

Proposed, adapted to the content that actually exists:

| Top level | Contains |
|---|---|
| **Shop** | All products, collections, shop by division, verification |
| **Science** | Science, Biology First™, ORIGINA Labs™, evidence, quality, regulatory, responsible science, IP |
| **Our World** | About, founder, Africa, culture, divisions, platforms, future |
| **Journal** | `/updates` index and the new `/updates/[slug]` detail pages |

Plus search, account and bag actions. All existing public URLs are preserved; any change gets a
redirect, alongside the 14 legacy redirects already in `next.config.ts`.

**Shop appears first only if commerce launches.** While the catalogue is empty, a Shop link leading
to an empty state is worse than no Shop link. The nav must be driven by whether approved products
exist — which is a business decision, recorded in `02-laravel-feature-parity.md` §5.
