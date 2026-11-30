import { describe, expect, it } from "vitest";
import {
  isValidSentReference,
  parseEnquiryFormData,
  validateEnquiry,
  type EnquiryFieldValues,
} from "@/lib/enquiries/validation";

function values(overrides: Partial<EnquiryFieldValues> = {}): EnquiryFieldValues {
  return {
    name: "Elizabeth Consoli",
    email: "someone@example.com",
    phone: "",
    organization: "",
    subject: "scientific",
    message: "A".repeat(30),
    ...overrides,
  };
}

describe("validateEnquiry", () => {
  it("accepts a complete, valid enquiry", () => {
    expect(validateEnquiry(values())).toEqual({});
  });

  it("rejects a name shorter than 2 or longer than 100 characters", () => {
    expect(validateEnquiry(values({ name: "A" })).name).toBeDefined();
    expect(validateEnquiry(values({ name: "A".repeat(101) })).name).toBeDefined();
    expect(validateEnquiry(values({ name: "Jo" })).name).toBeUndefined();
    expect(validateEnquiry(values({ name: "A".repeat(100) })).name).toBeUndefined();
  });

  it("rejects malformed email addresses", () => {
    for (const email of ["", "no-at-sign", "no@domain", "two@@at.com", "spaces in@mail.com"]) {
      expect(validateEnquiry(values({ email })).email, email).toBeDefined();
    }
    expect(validateEnquiry(values({ email: "a.b+tag@sub.example.co.tz" })).email).toBeUndefined();
  });

  it("treats phone as optional but validates its shape when present", () => {
    expect(validateEnquiry(values({ phone: "" })).phone).toBeUndefined();
    expect(validateEnquiry(values({ phone: "+255 712 345 678" })).phone).toBeUndefined();
    expect(validateEnquiry(values({ phone: "(022) 123-4567" })).phone).toBeUndefined();
    expect(validateEnquiry(values({ phone: "call me" })).phone).toBeDefined();
    expect(validateEnquiry(values({ phone: "1".repeat(41) })).phone).toBeDefined();
  });

  it("rejects a subject outside the approved option list", () => {
    expect(validateEnquiry(values({ subject: "" })).subject).toBeDefined();
    expect(validateEnquiry(values({ subject: "anything-else" })).subject).toBeDefined();
  });

  it("holds the message between 30 and 5,000 characters", () => {
    expect(validateEnquiry(values({ message: "A".repeat(29) })).message).toBeDefined();
    expect(validateEnquiry(values({ message: "A".repeat(30) })).message).toBeUndefined();
    expect(validateEnquiry(values({ message: "A".repeat(5000) })).message).toBeUndefined();
    expect(validateEnquiry(values({ message: "A".repeat(5001) })).message).toBeDefined();
  });

  it("reports every invalid field at once rather than stopping at the first", () => {
    const errors = validateEnquiry(values({ name: "", email: "nope", subject: "", message: "" }));
    expect(Object.keys(errors).sort()).toEqual(["email", "message", "name", "subject"]);
  });
});

describe("parseEnquiryFormData", () => {
  it("trims every field and lowercases the email", () => {
    const form = new FormData();
    form.set("name", "  Elizabeth Consoli  ");
    form.set("email", "  Someone@EXAMPLE.com ");
    form.set("phone", " +255 712 345 678 ");
    form.set("organization", "  ORIGINA  ");
    form.set("subject", " scientific ");
    form.set("message", "  hello  ");

    expect(parseEnquiryFormData(form)).toEqual({
      name: "Elizabeth Consoli",
      email: "someone@example.com",
      phone: "+255 712 345 678",
      organization: "ORIGINA",
      subject: "scientific",
      message: "hello",
    });
  });

  it("returns empty strings for absent fields instead of undefined", () => {
    expect(parseEnquiryFormData(new FormData())).toEqual({
      name: "",
      email: "",
      phone: "",
      organization: "",
      subject: "",
      message: "",
    });
  });
});

describe("isValidSentReference", () => {
  it("accepts the ORI-YYYYMMDD-XXXX shape with uppercase hex", () => {
    expect(isValidSentReference("ORI-20261130-A1F0")).toBe(true);
  });

  it("rejects lowercase hex, wrong lengths and arbitrary input", () => {
    for (const bad of ["ORI-20261130-a1f0", "ORI-2026113-A1F0", "ORI-20261130-A1F", "", "ORI--", "x"]) {
      expect(isValidSentReference(bad), bad).toBe(false);
    }
  });
});
