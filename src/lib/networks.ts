// Works out the mobile money network from a Zambian phone number.
export type Network = "mtn" | "airtel" | "zamtel";

export const NETWORKS: Record<Network, { name: string; color: string }> = {
  zamtel: { name: "Zamtel Kwacha", color: "#2e9e3e" },
  mtn: { name: "MTN MoMo", color: "#ffcc00" },
  airtel: { name: "Airtel Money", color: "#e40000" },
};

// Turns "096 123 4567", "+260961234567" or "260961234567" into "0961234567". Returns null if invalid.
export function normalizePhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("260")) d = "0" + d.slice(3);
  if (d.length === 9 && !d.startsWith("0")) d = "0" + d;
  return /^0[79][5-7]\d{7}$/.test(d) ? d : null;
}

export function detectNetwork(input: string): Network | null {
  const p = normalizePhone(input);
  if (!p) return null;
  const prefix = p.slice(0, 3);
  if (prefix === "095" || prefix === "075") return "zamtel";
  if (prefix === "096" || prefix === "076") return "mtn";
  if (prefix === "097" || prefix === "077") return "airtel";
  return null;
}
