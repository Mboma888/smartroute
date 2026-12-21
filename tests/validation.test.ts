import { describe, expect, it } from "vitest";
import { registerSchema } from "@/lib/validation";

const good = {
  fullName: "Mwila Banda",
  nrc: "123456/10/1",
  phone: "0961234567",
  plate: "abc 1234",
  route: "Kanyama – Town",
  ownerName: "",
  plan: "weekly",
};

describe("registerSchema", () => {
  it("accepts a correct registration and upper-cases the plate", () => {
    const r = registerSchema.safeParse(good);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.plate).toBe("ABC 1234");
  });

  it.each([
    ["nrc", "12345/10/1", "NRC should look like 123456/10/1."],
    ["plate", "1234 ABC", "Number plate should look like ABC 1234."],
    ["fullName", "Jo", "Enter your full name."],
    ["route", "  ", "Enter your route, for example Kanyama – Town."],
  ])("rejects a bad %s with a clear message", (field, value, message) => {
    const r = registerSchema.safeParse({ ...good, [field]: value });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe(message);
  });

  it("only allows weekly or monthly plans (no daily)", () => {
    expect(registerSchema.safeParse({ ...good, plan: "daily" }).success).toBe(false);
  });
});
