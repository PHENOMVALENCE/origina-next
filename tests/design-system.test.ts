import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/*
 * Design-system guards.
 *
 * These assert the rules in root `DESIGN.md` and
 * `docs/redevelopment/03-design-direction.md` against the stylesheets, so the
 * three that had already drifted cannot drift back silently:
 *
 *   - colour comes from tokens, never hex literals (admin.css had 35)
 *   - radius is 0 (admin.css had 9 non-zero declarations)
 *   - nothing is set below the 11px interface floor (admin.css reached 0.42rem
 *     / 6.7px)
 */

const read = (relative: string) =>
  readFileSync(fileURLToPath(new URL(`../${relative}`, import.meta.url)), "utf8");

const adminCss = read("src/app/admin/admin.css");
const enquiriesCss = read("src/app/admin/enquiries.css");
const globalsCss = read("src/app/globals.css");

const INTERFACE_FLOOR_PX = 11;

/** Every `font-size: <n>rem` in a stylesheet, as pixels at a 16px root. */
function fontSizesPx(css: string): number[] {
  return [...css.matchAll(/font-size:\s*([0-9.]+)rem/g)].map((m) => Number(m[1]) * 16);
}

/** Every `border-radius` value that is not zero. */
function nonZeroRadii(css: string): string[] {
  return [...css.matchAll(/border-radius:\s*([^;]+);/g)]
    .map((m) => m[1].trim())
    .filter((value) => !/^0(px|rem|%)?$/.test(value));
}

describe.each([
  ["admin.css", adminCss],
  ["enquiries.css", enquiriesCss],
])("%s", (name, css) => {
  it("declares no hex colour literals — colour comes from the role layer", () => {
    const hex = css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    expect(hex, `${name} should reference --color-* tokens instead of ${hex.join(", ")}`).toEqual([]);
  });

  it("sets no text below the 11px interface floor", () => {
    const tooSmall = fontSizesPx(css).filter((px) => px < INTERFACE_FLOOR_PX);
    expect(tooSmall, `${name} has text at ${tooSmall.join("px, ")}px`).toEqual([]);
  });

  it("references no stylesheet-local colour aliases that no longer exist", () => {
    // These were declared in admin.css's own :root and have been removed.
    const dangling = ["--noir", "--ivory", "--gold", "--graphite", "--stone", "--oxblood", "--serif", "--sans"];
    for (const name of dangling) {
      expect(css.includes(`var(${name})`), `${name} is no longer declared`).toBe(false);
    }
  });
});

describe("radius", () => {
  it("is 0 everywhere in the admin except genuine circular shapes", () => {
    // A brand mark, a status dot and the sign-in logo are shapes, not
    // containers; the squared-radius rule governs containers.
    expect(nonZeroRadii(adminCss)).toEqual(["50%", "50%", "50%"]);
    expect(nonZeroRadii(enquiriesCss)).toEqual([]);
  });
});

describe("fluid type scale", () => {
  const tokens = ["--text-display", "--text-title", "--text-lead", "--text-eyebrow"];

  it.each(tokens)("%s interpolates with clamp() rather than stepping at breakpoints", (token) => {
    const declaration = globalsCss.match(new RegExp(`${token}:\\s*([^;]+);`));
    expect(declaration, `${token} is not declared`).not.toBeNull();
    expect(declaration?.[1]).toMatch(/^clamp\(/);
  });

  it("never clamps below the 11px interface floor", () => {
    const eyebrow = globalsCss.match(/--text-eyebrow:\s*clamp\(([0-9.]+)rem/);
    expect(eyebrow).not.toBeNull();
    expect(Number(eyebrow?.[1]) * 16).toBeGreaterThanOrEqual(INTERFACE_FLOOR_PX);
  });
});

describe("state and commerce roles", () => {
  it.each([
    "--color-state-success",
    "--color-state-warning",
    "--color-state-danger",
    "--color-state-info",
    "--color-stock-in",
    "--color-stock-low",
    "--color-stock-out",
  ])("%s is declared", (token) => {
    expect(globalsCss).toContain(`${token}:`);
  });

  it("keeps the UI error red distinct from the B-Melanox crimson accent", () => {
    const danger = globalsCss.match(/--color-state-danger:\s*(#[0-9a-f]{6})/i)?.[1].toLowerCase();
    const crimson = globalsCss.match(/--color-crimson:\s*(#[0-9a-f]{6})/i)?.[1].toLowerCase();
    expect(danger).toBeDefined();
    expect(crimson).toBeDefined();
    expect(danger).not.toBe(crimson);
  });
});

describe("motion", () => {
  it.each([
    ["--duration-feedback", 120, 200],
    ["--duration-dropdown", 180, 250],
    ["--duration-drawer", 250, 350],
    ["--duration-reveal", 350, 600],
    ["--duration-image", 400, 600],
  ])("%s sits inside its agreed band", (token, min, max) => {
    const ms = Number(globalsCss.match(new RegExp(`${token}:\\s*([0-9.]+)ms`))?.[1]);
    expect(ms, `${token} is not declared in ms`).not.toBeNaN();
    expect(ms).toBeGreaterThanOrEqual(min);
    expect(ms).toBeLessThanOrEqual(max);
  });

  it("disables animation under prefers-reduced-motion", () => {
    expect(globalsCss).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });
});
