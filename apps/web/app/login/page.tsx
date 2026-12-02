"use client";

import { loginUserSchema } from "@codequest/shared";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "../../features/auth/auth-context";

type LoginError = {
  message: string;
};

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<LoginError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    setError(null);

    const validation = loginUserSchema.safeParse({
      email,
      password,
    });

    if (!validation.success) {
      setError({
        message: validation.error.issues[0]?.message ?? "Invalid input",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await login(validation.data);
      router.push("/dashboard");
    } catch {
      setError({
        message: "Login failed. Check your email and password.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="login-heading">
        <p className="eyebrow">CODEQUEST LAB / ACCESS</p>
        <h1 id="login-heading">Continue your quest.</h1>
        <p className="auth-intro">
          Sign in to continue learning, track your progress, and earn XP.
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error === null ? null : (
            <p className="form-error" role="alert">
              {error.message}
            </p>
          )}

          <button
            className="primary-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
            <span aria-hidden="true">→</span>
          </button>
        </form>
      </section>
    </main>
  );
}
