"use client";

import { useEffect, useRef, useState } from "react";
import { AGE_COOKIE } from "@/lib/age";

/**
 * Covers the whole shop until the visitor confirms they are old enough. The shop behind it is inert
 * (no clicks, keyboard focus or screen reader) and there is no way to dismiss the popup other than "Yes".
 * The answer lasts for the browser session only; no date of birth or other personal data is stored.
 */
export function AgeGate({
  verified,
  minimumAge,
  storeName,
  children,
}: {
  /** True when the session cookie was already present on the request. */
  verified: boolean;
  minimumAge: number;
  storeName: string;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<"ask" | "ok" | "refused">(verified ? "ok" : "ask");
  const yesButton = useRef<HTMLButtonElement>(null);
  const blocked = state !== "ok";

  useEffect(() => {
    if (!blocked) return;
    yesButton.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [blocked]);

  const accept = () => {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${AGE_COOKIE}=1; Path=/; SameSite=Lax${secure}`;
    setState("ok");
  };

  return (
    <>
      <div inert={blocked} aria-hidden={blocked || undefined}>
        {children}
      </div>
      {blocked && (
        <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-night/55 px-4 py-8 backdrop-blur-2xl">
          <div role="dialog" aria-modal="true" aria-labelledby="age-title" aria-describedby="age-text" className="glass-panel w-full max-w-[440px] bg-white/75 px-6 py-9 text-center sm:px-8">
            <p className="font-display text-[32px] uppercase leading-none">
              Kush<span className="text-flame"> Go</span>
            </p>
            {state === "ask" ? (
              <>
                <h2 id="age-title" className="mt-7 text-[23px] font-semibold leading-snug">
                  Are you {minimumAge} years old or above?
                </h2>
                <p id="age-text" className="mt-2 text-[17px] text-muted">
                  You must be at least {minimumAge} years old to enter {storeName}.
                </p>
                <div className="mt-7 grid gap-3">
                  <button
                    ref={yesButton}
                    type="button"
                    onClick={accept}
                    className="min-h-[52px] rounded-full flame-button px-4 font-bold uppercase tracking-[0.06em] text-white hover:bg-flame-dark"
                  >
                    Yes, I am {minimumAge} or older
                  </button>
                  <button
                    type="button"
                    onClick={() => setState("refused")}
                    className="min-h-[52px] glass-panel px-4 font-semibold uppercase tracking-[0.06em] hover:border-ink"
                  >
                    No, I am under {minimumAge}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 id="age-title" className="mt-7 text-[23px] font-semibold leading-snug">
                  Sorry, you must be {minimumAge} or older to enter {storeName}.
                </h2>
                <p id="age-text" className="mt-2 text-[17px] text-muted">
                  Please come back when you are {minimumAge}.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
