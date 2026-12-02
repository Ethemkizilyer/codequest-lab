"use client";

import { registerUserSchema, publicUserSchema } from "@codequest/shared";
import { FormEvent, useState } from "react";
import { apiClient, getApiErrorMessage } from "../../lib/api-client";
import { z } from "zod";

const registerResponseSchema = z.object({ data: publicUserSchema });

export default function RegisterPage() {
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = registerUserSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
      displayName: form.get("displayName"),
    });
    if (!input.success) {
      setMessage(input.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    try {
      await apiClient.post("/users", input.data, registerResponseSchema);
      setMessage("Account created. You can sign in.");
    } catch (error: unknown) {
      setMessage(getApiErrorMessage(error));
    }
  };

  return (
    <main className="auth-shell">
      <form className="auth-card auth-form" onSubmit={submit}>
        <p className="eyebrow">CODEQUEST LAB / REGISTER</p>
        <h1>Start your quest.</h1>
        <label htmlFor="displayName">Display name</label>
        <input id="displayName" name="displayName" required />
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required />
        {message && <p className="form-error">{message}</p>}
        <button className="primary-button" type="submit">Create account <span>→</span></button>
      </form>
    </main>
  );
}
