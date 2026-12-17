import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";

export default async function DonePage({ params }: PageProps<"/register/done/[busId]">) {
  const { busId } = await params;
  const { data: bus } = await db()
    .from("buses")
    .select("plate, route, qr_token, drivers(full_name, status)")
    .eq("id", busId)
    .maybeSingle();
  if (!bus) notFound();

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const payUrl = `${site}/pay/${bus.qr_token}`;
  const qrSvg = await QRCode.toString(payUrl, { type: "svg", margin: 1, width: 220 });
  const driver = Array.isArray(bus.drivers) ? bus.drivers[0] : bus.drivers;

  return (
    <main className="mx-auto w-full max-w-md p-4">
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-5 text-center dark:bg-neutral-900">
        <h1 className="text-2xl font-bold">You’re registered, {driver?.full_name.split(" ")[0]}</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          {driver?.status === "verified"
            ? "Your details are verified. Print this QR and stick it on your bus."
            : "The council is checking your details. You can print this QR now; it starts working once you are verified."}
        </p>
        <div className="rounded-xl bg-white p-3" dangerouslySetInnerHTML={{ __html: qrSvg }} />
        <p className="font-bold">{bus.plate} · {bus.route}</p>
        <a href={payUrl} className="text-green-800 underline dark:text-green-300">Open the pay page for this bus</a>
      </div>
    </main>
  );
}
