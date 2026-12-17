import { notFound } from "next/navigation";
import { db, kwacha, type Plan } from "@/lib/db";
import { currentPeriod, iso } from "@/lib/levy";

// This is the page a QR code opens. Phase 4 adds the real "Pay now" button.
export default async function PayPage({ params }: PageProps<"/pay/[token]">) {
  const { token } = await params;
  const supabase = db();
  const { data: bus } = await supabase
    .from("buses")
    .select("id, plate, route, plan, drivers(full_name, status)")
    .eq("qr_token", token)
    .maybeSingle();
  if (!bus) notFound();
  const driver = Array.isArray(bus.drivers) ? bus.drivers[0] : bus.drivers;

  const plan = bus.plan as Plan;
  const [{ data: rate }, { data: payments }] = await Promise.all([
    supabase.from("levy_rates").select("amount_ngwee").eq("plan", plan).single(),
    supabase.from("payments").select("receipt_no, amount_ngwee, period_start, period_end, paid_at")
      .eq("bus_id", bus.id).eq("status", "paid").order("period_end", { ascending: false }).limit(5),
  ]);
  const period = currentPeriod(plan);
  const paid = (payments ?? []).some((p) => p.period_end >= iso(new Date()));

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-4">
      <div className="rounded-2xl bg-white p-5 dark:bg-neutral-900">
        <h1 className="text-2xl font-bold">{driver?.full_name}</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{bus.plate} · {bus.route} · {driver?.status === "verified" ? "Verified driver" : "Waiting for council check"}</p>
      </div>
      <div className={`rounded-2xl p-5 ${paid ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-900"}`}>
        <p className="font-bold">{paid ? "Levy paid" : "Levy pending"}</p>
        <p className="text-sm">{plan === "weekly" ? "This week" : "This month"} ({period.start} to {period.end})</p>
        <p className="mt-1 text-3xl font-extrabold">{paid ? "Thank you" : `${kwacha(rate?.amount_ngwee ?? 0)} due`}</p>
      </div>
      <button disabled className="min-h-14 rounded-xl bg-green-800 text-lg font-bold text-white opacity-50">Pay now (coming soon)</button>
      <div className="rounded-2xl bg-white p-5 dark:bg-neutral-900">
        <h2 className="mb-2 font-bold">Recent payments</h2>
        {payments?.length ? payments.map((p) => (
          <div key={p.receipt_no} className="flex justify-between border-b border-neutral-200 py-2 text-sm dark:border-neutral-800">
            <span>{p.period_start} to {p.period_end}</span><span>{kwacha(p.amount_ngwee)} · {p.receipt_no}</span>
          </div>
        )) : <p className="text-sm text-neutral-600">No payments yet.</p>}
      </div>
    </main>
  );
}
