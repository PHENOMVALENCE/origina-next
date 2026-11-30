import { describe, expect, it } from "vitest";
import { divisionImages, founderImages, productImages } from "@/lib/content/images";
import { divisions } from "@/lib/content/divisions";

/*
 * Imagery honesty.
 *
 * A division may only carry a photograph of its own subject. Six entries were
 * removed because they presented founder portraits and generic product shots
 * as division imagery — see the note in `images.ts`. These tests stop that
 * being reintroduced by accident.
 */

// Widened to string: `founderImages` is `as const`, so an inferred Set would
// be keyed by the literal paths and reject a plain `string` lookup.
const founderSources = new Set<string>(Object.values(founderImages).map((image) => image.src));

describe("divisionImages", () => {
  it("never maps a founder portrait onto a division", () => {
    const offenders = Object.entries(divisionImages)
      .filter(([, image]) => founderSources.has(image.src))
      .map(([slug]) => slug);

    expect(
      offenders,
      `a photograph of the founder is not a picture of a division: ${offenders.join(", ")}`,
    ).toEqual([]);
  });

  it("only lists divisions that exist", () => {
    const slugs = new Set(divisions.map((division) => division.slug));
    for (const slug of Object.keys(divisionImages)) {
      expect(slugs.has(slug), `${slug} is not a known division`).toBe(true);
    }
  });

  it("carries B-Melanox, the one division with its own product photography", () => {
    expect(divisionImages["b-melanox"]).toBeDefined();
    expect(divisionImages["b-melanox"].src).toBe(productImages.pigmentCorrector.src);
  });

  it("gives every entry non-empty alternative text", () => {
    for (const [slug, image] of Object.entries(divisionImages)) {
      expect(image.alt.trim().length, `${slug} has empty alt text`).toBeGreaterThan(0);
    }
  });
});

describe("image registry", () => {
  it("gives every founder and product photograph non-empty alternative text", () => {
    for (const [key, image] of Object.entries({ ...founderImages, ...productImages })) {
      expect(image.alt.trim().length, `${key} has empty alt text`).toBeGreaterThan(0);
    }
  });

  it("points every asset at a path under /img/", () => {
    for (const [key, image] of Object.entries({ ...founderImages, ...productImages })) {
      expect(image.src.startsWith("/img/"), `${key} -> ${image.src}`).toBe(true);
    }
  });
});
