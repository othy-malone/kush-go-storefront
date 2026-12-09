"use client";

import { useActionState, useState } from "react";
import { login } from "../actions";
import { Notice, inputClass, primaryButton } from "../ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  // Controlled, because React clears uncontrolled fields after every submit and a wrong password would wipe the username.
  const [username, setUsername] = useState("");
  return (
    <form action={action} className="mt-7 space-y-4">
      <label className="block">
        <span className="font-medium">Username</span>
        <input
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
          autoCapitalize="none"
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className="font-medium">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </label>
      {state && <Notice result={state} />}
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
