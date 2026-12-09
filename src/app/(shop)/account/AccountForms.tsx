"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CUSTOMER_MIN_PASSWORD_LENGTH } from "@/lib/password-rules";
import { changeCustomerPassword, logIn, signUp, updateProfile, type AccountResult } from "./actions";

export const field = "mt-1.5 w-full glass-input px-4 py-3 text-[17px] outline-none focus:border-flame";
const button =
  "flex h-[54px] w-full items-center justify-center rounded-full flame-button text-[17px] font-bold uppercase tracking-[0.08em] text-white hover:bg-flame-dark disabled:opacity-70";

function Notice({ result }: { result: AccountResult | null }) {
  if (!result || (result.ok && !result.message)) return null;
  return (
    <p
      role={result.ok ? "status" : "alert"}
      className={`border px-4 py-3 ${result.ok ? "border-green-300 bg-green-50 text-green-900" : "border-red-300 bg-red-50 text-red-800"}`}
    >
      {result.ok ? result.message : result.error}
    </p>
  );
}

/**
 * React resets a form to its default values after every submit, so a wrong password would also
 * wipe the name and phone. The action sends back what was typed and it becomes the new default.
 * (Not controlled inputs: on a slow phone, text typed before the page finishes loading would be lost.)
 */
function typedBack<T extends Record<string, string>>(state: AccountResult | null, initial: T) {
  return (name: keyof T & string) => ({ name, defaultValue: state?.values?.[name] ?? initial[name] });
}

function Label({ text, optional, children }: { text: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-medium">
        {text} {optional && <span className="font-normal text-muted">(optional)</span>}
      </span>
      {children}
    </label>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(logIn, null);
  const bind = typedBack(state, { id: "" });
  return (
    <form action={action} className="mt-7 space-y-5">
      <input type="hidden" name="next" value={next} />
      <Label text="Phone number or email">
        <input {...bind("id")} required autoComplete="username" autoCapitalize="none" placeholder="0912 345 678 or you@example.com" className={field} />
      </Label>
      <Label text="Password">
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </Label>
      <Notice result={state} />
      <button type="submit" disabled={pending} className={button}>
        {pending ? "Logging in..." : "Log in"}
      </button>
      <p className="text-center text-muted">
        New to KUSH GO?{" "}
        <Link href={`/account/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-flame hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function SignupForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signUp, null);
  const bind = typedBack(state, { name: "", phone: "", email: "" });
  return (
    <form action={action} className="mt-7 space-y-5">
      <input type="hidden" name="next" value={next} />
      <Label text="Your name">
        <input {...bind("name")} required minLength={2} maxLength={80} autoComplete="name" className={field} />
      </Label>
      <p className="text-[15px] text-muted">Give a phone number, an email, or both. You can log in with either.</p>
      <Label text="Phone / WhatsApp">
        <input {...bind("phone")} type="tel" maxLength={25} autoComplete="tel" placeholder="+211 ..." className={field} />
      </Label>
      <Label text="Email">
        <input {...bind("email")} type="email" maxLength={254} autoComplete="email" autoCapitalize="none" className={field} />
      </Label>
      <Label text="Password">
        <input name="password" type="password" required minLength={CUSTOMER_MIN_PASSWORD_LENGTH} autoComplete="new-password" className={field} />
        <span className="mt-1 block text-[14px] text-muted">At least {CUSTOMER_MIN_PASSWORD_LENGTH} characters.</span>
      </Label>
      <Label text="Type the password again">
        <input name="repeat" type="password" required autoComplete="new-password" className={field} />
      </Label>
      <Notice result={state} />
      <button type="submit" disabled={pending} className={button}>
        {pending ? "Creating account..." : "Create account"}
      </button>
      <p className="text-center text-muted">
        Already have an account?{" "}
        <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="font-semibold text-flame hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}

export function ProfileForm(initial: { name: string; phone: string; email: string; area: string; address: string }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  const bind = typedBack(state, initial);
  return (
    <form action={action} className="mt-5 space-y-5">
      <Label text="Name">
        <input {...bind("name")} required minLength={2} maxLength={80} autoComplete="name" className={field} />
      </Label>
      <div className="grid gap-5 sm:grid-cols-2">
        <Label text="Phone / WhatsApp">
          <input {...bind("phone")} type="tel" maxLength={25} autoComplete="tel" className={field} />
        </Label>
        <Label text="Email">
          <input {...bind("email")} type="email" maxLength={254} autoComplete="email" autoCapitalize="none" className={field} />
        </Label>
      </div>
      <Label text="Area / neighbourhood" optional>
        <input {...bind("area")} maxLength={120} className={field} />
      </Label>
      <Label text="Directions" optional>
        <input {...bind("address")} maxLength={300} className={field} />
      </Label>
      <Notice result={state} />
      <button type="submit" disabled={pending} className={`${button} sm:w-auto sm:px-8`}>
        {pending ? "Saving..." : "Save details"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changeCustomerPassword, null);
  return (
    <form action={action} className="mt-5 space-y-5">
      <Label text="Current password">
        <input name="current" type="password" required autoComplete="current-password" className={field} />
      </Label>
      <Label text="New password">
        <input name="newPassword" type="password" required minLength={CUSTOMER_MIN_PASSWORD_LENGTH} autoComplete="new-password" className={field} />
      </Label>
      <Label text="Type the new password again">
        <input name="repeat" type="password" required autoComplete="new-password" className={field} />
      </Label>
      <Notice result={state} />
      <button type="submit" disabled={pending} className={`${button} sm:w-auto sm:px-8`}>
        {pending ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}
