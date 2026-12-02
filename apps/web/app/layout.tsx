import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "CodeQuest Lab",
  description: "Learn full-stack development through practical quests.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body>
        <nav className="site-nav">
          <Link href="/">CodeQuest Lab</Link>
          <div>
            <Link href="/learning-paths">Paths</Link>
            <Link href="/progress">Progress</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/login">Login</Link>
          </div>
        </nav>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
