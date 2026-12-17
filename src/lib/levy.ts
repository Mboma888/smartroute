import type { Plan } from "./db";

// The period a payment made today would cover. Weekly = Monday to Sunday, monthly = calendar month.
export function currentPeriod(plan: Plan, today = new Date()) {
  const d = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  if (plan === "weekly") {
    const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
    const start = new Date(d); start.setUTCDate(d.getUTCDate() - dow);
    const end = new Date(start); end.setUTCDate(start.getUTCDate() + 6);
    return { start: iso(start), end: iso(end) };
  }
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  return { start: iso(start), end: iso(end) };
}

export const iso = (d: Date) => d.toISOString().slice(0, 10);
