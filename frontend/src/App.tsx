import { isApiConfigured } from "./lib/api/client";

export default function App() {
  if (import.meta.env.DEV && !isApiConfigured()) {
    return (
      <main role="alert" className="flex min-h-dvh items-center justify-center bg-page px-5 py-10 text-ink">
        <section className="w-full max-w-lg rounded-[10px] border border-border bg-white p-6 sm:p-8">
          <h1 className="font-heading text-2xl font-semibold text-primary">Configuration required</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Set <code className="rounded bg-page px-1.5 py-0.5 font-mono">VITE_API_URL</code> in
            <code className="ml-1 rounded bg-page px-1.5 py-0.5 font-mono">frontend/.env</code> to the backend API URL, then restart the frontend.
          </p>
          <p className="mt-3 break-all text-sm text-muted">Example: VITE_API_URL=http://localhost:4000/api/v1</p>
        </section>
      </main>
    );
  }
  return (
    <main className="min-h-dvh bg-page px-6 py-10 text-ink">
      <p className="font-heading text-3xl font-semibold text-primary">CareConnect</p>
      <p className="mt-3 text-muted">Care starts with trust.</p>
    </main>
  );
}
