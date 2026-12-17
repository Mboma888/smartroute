"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

// TODO (phase 3): check that the person calling this is a logged-in council officer.
export async function setDriverStatus(driverId: string, status: "verified" | "rejected") {
  await db()
    .from("drivers")
    .update({ status, verified_at: status === "verified" ? new Date().toISOString() : null })
    .eq("id", driverId);
  revalidatePath("/council");
}
