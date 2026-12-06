import { describe, expect, it } from "vitest";
import { breadcrumbJsonLd, founderJsonLd, publicRoutes } from "@/lib/site";

describe("breadcrumbJsonLd", () => {
  it("numbers positions from 1 in trail order", () => {
    const data = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Science", path: "/science" },
      { name: "Evidence", path: "/science/evidence" },
    ]);

    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement.map((entry) => entry.position)).toEqual([1, 2, 3]);
    expect(data.itemListElement.map((entry) => entry.name)).toEqual(["Home", "Science", "Evidence"]);
  });

  it("renders the site root without a trailing slash", () => {
    const [home] = breadcrumbJsonLd([{ name: "Home", path: "/" }]).itemListElement;
    expect(home.item).not.toMatch(/\/$/);
  });

  it("builds absolute URLs for every entry", () => {
    const data = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Updates", path: "/updates" },
    ]);

    for (const entry of data.itemListElement) {
      expect(entry.item).toMatch(/^https?:\/\//);
    }
  });
});

describe("founderJsonLd", () => {
  it("describes a Person affiliated with the institution", () => {
    expect(founderJsonLd["@type"]).toBe("Person");
    expect(founderJsonLd.name).toBe("Dr. Elizabeth Consoli");
    expect(founderJsonLd.worksFor.name).toBe("ORIGINA");
  });

  it("asserts no credentials, awards or qualifications", () => {
    // Claim safety: nothing may be published that the approved source content
    // does not already state. Adding any of these needs sourced approval.
    const keys = Object.keys(founderJsonLd);
    for (const forbidden of ["award", "hasCredential", "alumniOf", "honorificPrefix", "knowsAbout"]) {
      expect(keys, `${forbidden} needs approved sourcing`).not.toContain(forbidden);
    }
  });
});

describe("publicRoutes", () => {
  it("lists /updates so the archive is discoverable", () => {
    expect(publicRoutes).toContain("/updates");
  });

  it("holds no duplicates", () => {
    expect(new Set(publicRoutes).size).toBe(publicRoutes.length);
  });

  it("starts every route with a slash, except the empty home route", () => {
    for (const route of publicRoutes) {
      if (route === "") continue;
      expect(route.startsWith("/"), route).toBe(true);
    }
  });
});
