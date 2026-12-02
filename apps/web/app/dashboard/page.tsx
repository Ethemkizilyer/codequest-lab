"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { dashboardResponseSchema, type DashboardSummary } from "@codequest/shared";
import { apiClient, getApiErrorMessage } from "../../lib/api-client";
import { useAuth } from "../../features/auth/auth-context";

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [message, setMessage] = useState("Loading your quest board...");
  const { isLoading, user, logout } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (user === null) return;
    apiClient.get("/me/dashboard", dashboardResponseSchema)
      .then((response) => { setDashboard(response.data); setMessage(""); })
      .catch((error: unknown) => setMessage(getApiErrorMessage(error)));
  }, [isLoading, user]);

  if (dashboard === null) {
    return (
      <main className="status-shell">
        <p className="eyebrow">CODEQUEST LAB / DASHBOARD</p>
        <h1>Your quest board.</h1>
        <p className="empty-state">
          {user === null && !isLoading ? "Authentication is required." : message}
        </p>
        {user === null && !isLoading && <Link className="primary-button" href="/login">Sign in →</Link>}
      </main>
    );
  }

  return (
    <main className="paths-shell">
      <p className="eyebrow">CODEQUEST LAB / DASHBOARD</p>
      <h1>Welcome back, {dashboard.user.displayName}.</h1>
      <button className="text-button static-button" type="button" onClick={() => void logout()}>
        Sign out
      </button>
      <div className="stat-grid">
        <div className="stat-card"><strong>{dashboard.user.totalXp}</strong><span>Total XP</span></div>
        <div className="stat-card"><strong>{dashboard.progress.completedQuestCount}/{dashboard.progress.totalQuestCount}</strong><span>Quests complete</span></div>
        <div className="stat-card"><strong>{dashboard.progress.completionPercentage}%</strong><span>Path progress</span></div>
      </div>
      <section className="recent-list">
        <div className="section-heading"><h2>Recent wins</h2><Link href="/progress">See all →</Link></div>
        {dashboard.recentQuests.length === 0 ? (
          <p className="empty-state">Your first completed quest is waiting.</p>
        ) : dashboard.recentQuests.map((item) => (
          <article className="recent-item" key={item.id}>
            <div><span className="level">{item.quest.difficulty}</span><h3>{item.quest.title}</h3><p>{item.quest.learningPath.title}</p></div>
            <strong>+{item.earnedXp} XP</strong>
          </article>
        ))}
      </section>
    </main>
  );
}
