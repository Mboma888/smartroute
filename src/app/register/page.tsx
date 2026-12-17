import RegisterForm from "./RegisterForm";

export const metadata = { title: "Register your bus · Smartroute" };

export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <div className="rounded-2xl bg-white p-5 dark:bg-neutral-900">
        <h1 className="mb-1 text-2xl font-bold">Register your bus</h1>
        <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">The council checks your details before your QR goes live.</p>
        <RegisterForm />
      </div>
    </main>
  );
}
