import { describe, expect, it } from "vitest";
import { isDivisionLayer, layerForPath } from "@/lib/layer";

describe("layerForPath", () => {
  it("puts individual division pages on the division layer", () => {
    for (const slug of ["b-melanox", "bettyworld", "bvalence", "divine", "novia", "skin-safari"]) {
      expect(layerForPath(`/divisions/${slug}`), slug).toBe("division");
    }
  });

  it("keeps the /divisions index institutional — the institution describing its portfolio", () => {
    expect(layerForPath("/divisions")).toBe("institution");
    expect(layerForPath("/divisions/")).toBe("institution");
  });

  it("treats every other public route as institutional", () => {
    for (const path of ["/", "/about", "/science", "/science/evidence", "/labs", "/founder", "/future/academy"]) {
      expect(layerForPath(path), path).toBe("institution");
    }
  });

  it("resolves nested paths under a division to the division layer", () => {
    expect(layerForPath("/divisions/b-melanox/anything")).toBe("division");
  });

  it("isDivisionLayer agrees with layerForPath", () => {
    expect(isDivisionLayer("/divisions/novia")).toBe(true);
    expect(isDivisionLayer("/divisions")).toBe(false);
    expect(isDivisionLayer("/about")).toBe(false);
  });
});
