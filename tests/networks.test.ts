import { describe, expect, it } from "vitest";
import { detectNetwork, normalizePhone } from "@/lib/networks";

describe("normalizePhone", () => {
  it("accepts the common ways people type a Zambian number", () => {
    expect(normalizePhone("0961234567")).toBe("0961234567");
    expect(normalizePhone("096 123 4567")).toBe("0961234567");
    expect(normalizePhone("+260961234567")).toBe("0961234567");
    expect(normalizePhone("260 97 123 4567")).toBe("0971234567");
    expect(normalizePhone("961234567")).toBe("0961234567");
  });

  it("rejects numbers that are too short, too long or not mobile", () => {
    expect(normalizePhone("096123456")).toBeNull();
    expect(normalizePhone("09612345678")).toBeNull();
    expect(normalizePhone("0211234567")).toBeNull(); // landline
    expect(normalizePhone("")).toBeNull();
    expect(normalizePhone("hello")).toBeNull();
  });
});

describe("detectNetwork", () => {
  it.each([
    ["0951234567", "zamtel"],
    ["0751234567", "zamtel"],
    ["0961234567", "mtn"],
    ["0761234567", "mtn"],
    ["0971234567", "airtel"],
    ["0771234567", "airtel"],
  ])("%s is %s", (phone, network) => {
    expect(detectNetwork(phone)).toBe(network);
  });

  it("works on numbers typed with +260 and spaces", () => {
    expect(detectNetwork("+260 96 123 4567")).toBe("mtn");
  });

  it("returns null for invalid numbers", () => {
    expect(detectNetwork("12345")).toBeNull();
  });
});
