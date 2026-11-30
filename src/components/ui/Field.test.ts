import { describe, expect, it } from "vitest";
import { describedBy, fieldIds } from "@/components/ui/Field";

describe("fieldIds", () => {
  it("derives stable hint and error ids from the control id", () => {
    expect(fieldIds("email")).toEqual({ hintId: "email-hint", errorId: "email-error" });
  });
});

describe("describedBy", () => {
  it("returns undefined when nothing describes the control", () => {
    expect(describedBy("email", false, false)).toBeUndefined();
  });

  it("names the hint alone", () => {
    expect(describedBy("email", true, false)).toBe("email-hint");
  });

  it("names the error alone", () => {
    expect(describedBy("email", false, true)).toBe("email-error");
  });

  it("names hint before error when both are present, so both are announced", () => {
    expect(describedBy("email", true, true)).toBe("email-hint email-error");
  });
});
