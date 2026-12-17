import "server-only";
import { createClient } from "@supabase/supabase-js";

// Server-only Supabase client. It uses the secret service key, so it must never reach the browser.
export function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not set up. Copy .env.example to .env.local and fill in your keys.");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

export type Plan = "weekly" | "monthly";

export function kwacha(ngwee: number) {
  return "K" + (ngwee / 100).toLocaleString("en-ZM", { maximumFractionDigits: 2 });
}
