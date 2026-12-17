"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { detectNetwork, normalizePhone } from "@/lib/networks";

export type RegisterState = { error?: string; fields?: Record<string, string> };

const schema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name."),
  nrc: z
    .string()
    .trim()
    .regex(/^\d{6}\/\d{2}\/\d$/, "NRC should look like 123456/10/1."),
  phone: z.string().trim(),
  plate: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2,3} ?\d{1,4}( ?[A-Z]{1,2})?$/, "Number plate should look like ABC 1234."),
  route: z.string().trim().min(3, "Enter your route, for example Kanyama – Town."),
  ownerName: z.string().trim().optional(),
  plan: z.enum(["weekly", "monthly"]),
});

export async function registerBus(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const raw = Object.fromEntries(
    ["fullName", "nrc", "phone", "plate", "route", "ownerName", "plan"].map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const parsed = schema.safeParse(raw);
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
