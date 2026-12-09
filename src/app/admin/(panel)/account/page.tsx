"use client";

import { useActionState } from "react";
import { MIN_PASSWORD_LENGTH } from "@/lib/password-rules";
import { changePassword } from "../../actions";
import { Notice, PageTitle, inputClass, primaryButton } from "../../ui";

export default function AccountPage() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <>
      <PageTitle>Change password</PageTitle>
      <form action={action} className="mt-6 max-w-[420px] space-y-4 border border-line bg-white p-5">
        <label className="block">
          <span className="font-medium">Current password</span>
          <input name="current" type="password" required autoComplete="current-password" className={inputClass} />
        </label>
        <label className="block">
          <span className="font-medium">New password</span>
          <span className="block text-[13px] text-muted">At least {MIN_PASSWORD_LENGTH} characters</span>
          <input name="next" type="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" className={inputClass} />
        </label>
        <label className="block">
          <span className="font-medium">Repeat new password</span>
          <input name="repeat" type="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" className={inputClass} />
        </label>
        {state && <Notice result={state} />}
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving..." : "Change password"}
        </button>
      </form>
    </>
  );
}
