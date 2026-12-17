import { connection } from "next/server";
import { db, kwacha } from "@/lib/db";
import { iso } from "@/lib/levy";
import { setDriverStatus } from "./actions";

export const metadata = { title: "Council dashboard · Smartroute" };

export default async function CouncilPage() {
  await connection(); // always load fresh data on each visit
  const supabase = db();
  const today = iso(new Date());
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);

  const [{ data: buses }, { data: weekPaid }] = await Promise.all([
    supabase.from("buses").select("id, plate, route, plan, drivers(id, full_name, phone, status)").order("created_at", { ascending: false }),
    supabase.from("payments").select("bus_id, amount_ngwee, period_end").eq("status", "paid").gte("paid_at", weekAgo.toISOString()),
  ]);
  const { data: current } = await supabase.from("payments").select("bus_id").eq("status", "paid").gte("period_end", today);
  const paidNow = new Set((current ?? []).map((p) => p.bus_id));
  const rows = (buses ?? []).map((b) => ({ ...b, driver: Array.isArray(b.drivers) ? b.drivers[0] : b.drivers }));
  const collected = (weekPaid ?? []).reduce((s, p) => s + p.amount_ngwee, 0);
  const pending = rows.filter((r) => r.driver?.status === "pending");

  const kpis = [
    ["Registered buses", rows.length.toLocaleString()],
    ["Waiting for verification", pending.length.toLocaleString()],
    ["Paid up right now", paidNow.size.toLocaleString()],
    ["Collected last 7 days", kwacha(collected)],
  ];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Lusaka City Council · Smartroute</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white p-4 dark:bg-neutral-900">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{label}</p>
            <p className="text-2xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white p-4 dark:bg-neutral-900">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b">{["Driver", "Phone", "Plate", "Route", "Plan", "Levy", "Check", ""].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-neutral-200 dark:border-neutral-800">
                <td className="p-2">{r.driver?.full_name}</td>
                <td className="p-2">{r.driver?.phone}</td>
                <td className="p-2 font-mono">{r.plate}</td>
                <td className="p-2">{r.route}</td>
                <td className="p-2 capitalize">{r.plan}</td>
                <td className="p-2">{paidNow.has(r.id) ? <span className="rounded-full bg-green-100 px-3 py-0.5 font-bold text-green-900">Paid</span> : <span className="rounded-full bg-red-100 px-3 py-0.5 font-bold text-red-900">Unpaid</span>}</td>
                <td className="p-2 capitalize">{r.driver?.status}</td>
                <td className="p-2">
                  {r.driver && r.driver.status === "pending" && (
                    <div className="flex gap-2">
                      <form action={setDriverStatus.bind(null, r.driver.id, "verified")}><button className="rounded-lg bg-green-800 px-3 py-1.5 font-bold text-white">Verify</button></form>
                      <form action={setDriverStatus.bind(null, r.driver.id, "rejected")}><button className="rounded-lg border-2 border-red-800 px-3 py-1 font-bold text-red-800">Reject</button></form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="p-4 text-neutral-600">No buses registered yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
