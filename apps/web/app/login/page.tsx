"use client";

import { loginUserSchema } from "@codequest/shared";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "../../features/auth/auth-context";
import { getApiErrorMessage } from "../../lib/api-client";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = loginUserSchema.safeParse({ email, password });
    if (!input.success) {
      setMessage(input.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    try {
      await login(input.data);
      router.push("/dashboard");
    } catch (error: unknown) {
      setMessage(getApiErrorMessage(error));
    }
  };

  return (
    <main className="auth-shell">
      <form className="auth-card auth-form" onSubmit={submit}>
        <p className="eyebrow">CODEQUEST LAB / LOGIN</p>
        <h1>Continue your quest.</h1>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        {message && <p className="form-error">{message}</p>}
        <button className="primary-button" type="submit">Sign in <span>→</span></button>
      </form>
    </main>
  );
}
