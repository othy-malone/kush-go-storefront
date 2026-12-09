import type { ActionResult } from "./actions";

export const inputClass = "mt-1.5 w-full border border-line bg-white px-3 py-2.5 text-[16px] outline-none focus:border-flame";

export const primaryButton =
  "inline-flex h-[46px] items-center justify-center gap-2 bg-flame px-5 font-bold uppercase tracking-[0.06em] text-white hover:bg-flame-dark disabled:opacity-60";

export const secondaryButton =
  "inline-flex h-[42px] items-center justify-center gap-2 border border-line bg-white px-4 font-semibold hover:border-ink disabled:opacity-60";

export function Notice({ result }: { result: ActionResult }) {
  if (result.ok && !result.message) return null;
  return (
    <p
      role={result.ok ? "status" : "alert"}
      className={`border px-4 py-3 ${result.ok ? "border-green-300 bg-green-50 text-green-900" : "border-red-300 bg-red-50 text-red-800"}`}
    >
      {result.ok ? result.message : result.error}
    </p>
  );
}

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-[34px] uppercase leading-none">{children}</h1>
      {action}
    </div>
  );
}
