"use server";

import { redirect } from "next/navigation";
import { registerSchema } from "@/lib/validation";
import { db } from "@/lib/db";
import { detectNetwork, normalizePhone } from "@/lib/networks";

export type RegisterState = { error?: string; fields?: Record<string, string> };

export async function registerBus(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const raw = Object.fromEntries(
    ["fullName", "nrc", "phone", "plate", "route", "ownerName", "plan"].map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields: raw };

  const v = parsed.data;
  const phone = normalizePhone(v.phone);
  if (!phone || !detectNetwork(phone)) {
    return { error: "Enter an MTN, Airtel or Zamtel number, like 096 123 4567.", fields: raw };
  }
  const plate = v.plate.replace(/\s+/g, " ");
  const supabase = db();

  // Reuse the driver if this NRC is already registered (one driver can have several buses).
  const { data: existing } = await supabase.from("drivers").select("id").eq("nrc", v.nrc).maybeSingle();
  let driverId = existing?.id as string | undefined;
  if (!driverId) {
    const { data, error } = await supabase
      .from("drivers")
      .insert({ full_name: v.fullName, nrc: v.nrc, phone })
      .select("id")
      .single();
    if (error) return { error: "Could not save your details. Please try again.", fields: raw };
    driverId = data.id;
  }

  const { data: bus, error } = await supabase
    .from("buses")
    .insert({ driver_id: driverId, plate, route: v.route, owner_name: v.ownerName || null, plan: v.plan })
    .select("id")
    .single();
  if (error) {
    const dup = error.code === "23505";
    return { error: dup ? `Bus ${plate} is already registered.` : "Could not save the bus. Please try again.", fields: raw };
  }

  redirect(`/register/done/${bus.id}`);
}
