"use client";

import { useActionState, useState } from "react";
import { registerBus, type RegisterState } from "./actions";
import { NETWORKS, detectNetwork } from "@/lib/networks";

const input = "mt-1.5 w-full min-h-12 rounded-xl border-2 border-green-200 bg-white px-3.5 text-base dark:bg-neutral-900 dark:border-green-900";

export default function RegisterForm() {
  const [state, action, pending] = useActionState<RegisterState, FormData>(registerBus, {});
  const f = state.fields ?? {};
  const [phone, setPhone] = useState(f.phone ?? "");
  const net = detectNetwork(phone);

  return (
    <form action={action} className="flex flex-col gap-4">
      {state.error && <p role="alert" className="rounded-xl bg-red-100 p-3 text-red-900">{state.error}</p>}
      <label className="text-sm text-neutral-600 dark:text-neutral-300">Full name
        <input name="fullName" required defaultValue={f.fullName} className={input} autoComplete="name" />
      </label>
      <label className="text-sm text-neutral-600 dark:text-neutral-300">NRC number
        <input name="nrc" required defaultValue={f.nrc} placeholder="123456/10/1" className={input} />
      </label>
      <label className="text-sm text-neutral-600 dark:text-neutral-300">Mobile money number
        <input name="phone" required inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="096 123 4567" className={input} />
        {phone && <span className="mt-1 block text-sm">{net ? NETWORKS[net].name : "Network not recognised"}</span>}
      </label>
      <label className="text-sm text-neutral-600 dark:text-neutral-300">Number plate
        <input name="plate" required defaultValue={f.plate} placeholder="ABC 1234" className={input + " uppercase"} />
      </label>
      <label className="text-sm text-neutral-600 dark:text-neutral-300">Route
        <input name="route" required defaultValue={f.route} placeholder="Kanyama – Town" className={input} />
      </label>
      <label className="text-sm text-neutral-600 dark:text-neutral-300">Bus owner (if not you)
        <input name="ownerName" defaultValue={f.ownerName} className={input} />
      </label>
      <fieldset className="flex gap-3">
        <legend className="mb-1.5 text-sm text-neutral-600 dark:text-neutral-300">How will you pay?</legend>
        {(["weekly", "monthly"] as const).map((p) => (
          <label key={p} className="flex flex-1 min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 border-green-800 font-bold text-green-900 has-[:checked]:bg-green-800 has-[:checked]:text-white dark:text-green-300">
            <input type="radio" name="plan" value={p} defaultChecked={(f.plan || "weekly") === p} className="sr-only" />
            {p === "weekly" ? "Weekly" : "Monthly"}
          </label>
        ))}
      </fieldset>
      <button disabled={pending} className="min-h-14 rounded-xl bg-green-800 text-lg font-bold text-white disabled:opacity-60">
        {pending ? "Saving…" : "Register and get my QR"}
      </button>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Your details are used only for levy collection and are protected under the Zambia Data Protection Act.
      </p>
    </form>
  );
}
