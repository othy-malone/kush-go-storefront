import { describe, expect, it } from "vitest";
import { normalizeEmail, normalizePhone, parseLoginId } from "./customer-identity";

describe("normalizePhone", () => {
  it("writes every form of the same number the same way", () => {
    for (const input of ["+211 912 345 678", "00211912345678", "0912345678", "0912-345-678", "211912345678"]) {
      expect(normalizePhone(input)).toBe("211912345678");
    }
  });

  it("keeps foreign numbers that carry their country code", () => {
    expect(normalizePhone("+254 700 000 000")).toBe("254700000000");
  });

  it("rejects things that are not phone numbers", () => {
    for (const input of ["", "abc", "12345", "+0912345678", "0912345678x", "1".repeat(20)]) {
      expect(normalizePhone(input)).toBeNull();
    }
  });
});

describe("normalizeEmail", () => {
  it("lower-cases and trims", () => {
    expect(normalizeEmail("  Juba@Example.COM ")).toBe("juba@example.com");
  });

  it("rejects malformed addresses", () => {
    for (const input of ["", "a@b", "@example.com", "a b@example.com"]) expect(normalizeEmail(input)).toBeNull();
  });
});

describe("parseLoginId", () => {
  it("picks email or phone", () => {
    expect(parseLoginId("Me@Example.com")).toEqual({ email: "me@example.com" });
    expect(parseLoginId("0912 345 678")).toEqual({ phone: "211912345678" });
    expect(parseLoginId("me@")).toBeNull();
  });
});
