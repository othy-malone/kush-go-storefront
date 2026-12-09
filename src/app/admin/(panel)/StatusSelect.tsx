"use client";

import { useState, useTransition } from "react";
import { setOrderStatus } from "../actions";

const COLORS: Record<string, string> = {
  NEW: "border-flame bg-orange-50 text-flame-dark",
  CONFIRMED: "border-blue-300 bg-blue-50 text-blue-900",
  OUT_FOR_DELIVERY: "border-amber-300 bg-amber-50 text-amber-900",
  DELIVERED: "border-green-300 bg-green-50 text-green-900",
  CANCELLED: "border-line bg-sand text-muted",
};

export function StatusSelect({ orderId, status, labels }: { orderId: string; status: string; labels: Record<string, string> }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="text-right">
      <select
        aria-label="Order status"
        value={value}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value;
          const previous = value;
          setValue(next);
          setError("");
          startTransition(async () => {
            const result = await setOrderStatus(orderId, next);
            if (!result.ok) {
              setValue(previous);
              setError(result.error);
            }
          });
        }}
        className={`border px-3 py-2 font-semibold ${COLORS[value] ?? ""}`}
      >
        {Object.entries(labels).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-[13px] text-red-700">{error}</p>}
    </div>
  );
}
