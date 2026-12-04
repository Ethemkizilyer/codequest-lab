"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-context";

export function NavAuth() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  if (isLoading) return null;

  if (user === null) {
    return (
      <>
        <Link href="/register">Register</Link>
        <Link href="/login">Login</Link>
      </>
    );
  }

  return (
    <>
      <span className="nav-user">{user.displayName}</span>
      <button className="nav-signout" type="button" onClick={handleLogout}>
        Sign out
      </button>
    </>
  );
}
