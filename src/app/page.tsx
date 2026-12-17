import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-4">
      <div className="rounded-2xl bg-white p-5 dark:bg-neutral-900">
        <h1 className="text-2xl font-bold">Smartroute</h1>
        <p className="mt-1 text-neutral-600 dark:text-neutral-400">Pay your bus levy with mobile money. No queues, no cash.</p>
      </div>
      <Link href="/register" className="flex min-h-14 items-center justify-center rounded-xl bg-green-800 text-lg font-bold text-white">Register your bus</Link>
      <Link href="/council" className="flex min-h-14 items-center justify-center rounded-xl border-2 border-green-800 text-lg font-bold text-green-800 dark:text-green-300">Council dashboard</Link>
    </main>
  );
}
