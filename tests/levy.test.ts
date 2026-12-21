import { describe, expect, it } from "vitest";
import { currentPeriod } from "@/lib/levy";

// Months in new Date(y, m, d) start at 0, so 11 = December.
describe("currentPeriod weekly", () => {
  it("runs Monday to Sunday for a mid-week day", () => {
    expect(currentPeriod("weekly", new Date(2026, 11, 17))).toEqual({ start: "2026-12-14", end: "2026-12-20" });
  });

  it("treats Monday as the first day of its own week", () => {
    expect(currentPeriod("weekly", new Date(2026, 11, 14))).toEqual({ start: "2026-12-14", end: "2026-12-20" });
  });

  it("treats Sunday as the last day of the week before it", () => {
    expect(currentPeriod("weekly", new Date(2026, 11, 20))).toEqual({ start: "2026-12-14", end: "2026-12-20" });
  });

  it("crosses into the next year", () => {
    expect(currentPeriod("weekly", new Date(2026, 11, 31))).toEqual({ start: "2026-12-28", end: "2027-01-03" });
  });
});

describe("currentPeriod monthly", () => {
  it("covers the whole calendar month", () => {
    expect(currentPeriod("monthly", new Date(2026, 11, 17))).toEqual({ start: "2026-12-01", end: "2026-12-31" });
  });

  it("knows February is short, including leap years", () => {
    expect(currentPeriod("monthly", new Date(2027, 1, 10))).toEqual({ start: "2027-02-01", end: "2027-02-28" });
    expect(currentPeriod("monthly", new Date(2028, 1, 10))).toEqual({ start: "2028-02-01", end: "2028-02-29" });
  });
});
