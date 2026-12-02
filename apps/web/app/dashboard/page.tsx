"use client";

import type { DashboardSummary } from "@codequest/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "../../features/auth/auth-context";
import { fetchDashboard } from "../../features/dashboard/dashboard.api";

export default function DashboardPage() {
  const router = useRouter();
  const { accessToken, user, isLoading, logout } = useAuth();
  const [dashboard, setDashboard] =
    useState<DashboardSummary["data"] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (accessToken === null) {
      router.replace("/login");
      return;
    }

    const loadDashboard = async (): Promise<void> => {
      try {
        const response = await fetchDashboard(accessToken);
        setDashboard(response.data);
      } catch {
        setErrorMessage("Dashboard could not be loaded.");
      }
    };

    void loadDashboard();
  }, [accessToken, isLoading, router]);

  if (isLoading || user === null) {
    return (
      <main className="dashboard-shell">
        <p className="loading-state">Loading your quest board...</p>
      </main>
    );
  }

  if (errorMessage !== null) {
    return (
      <main className="dashboard-shell">
        <p className="eyebrow">CODEQUEST LAB / DASHBOARD</p>
        <h1>Something went wrong.</h1>
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
        <Link className="text-link" href="/learning-paths">
          Explore learning paths →
        </Link>
      </main>
    );
  }

  if (dashboard === null) {
    return (
      <main className="dashboard-shell">
        <p className="loading-state">Preparing your quest board...</p>
      </main>
    );
  }

  const handleLogout = async (): Promise<void> => {
    await logout();
    router.replace("/login");
  };

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">CODEQUEST LAB / DASHBOARD</p>
          <h1>Welcome, {dashboard.user.displayName}.</h1>
        </div>
        <button
          className="text-button static-button"
          type="button"
          onClick={handleLogout}
        >
          Sign out
        </button>
      </header>

      <section className="stats-grid" aria-label="Learning summary">
        <article className="stat-card">
          <span className="stat-label">Total XP</span>
          <strong>{dashboard.user.totalXp}</strong>
        </article>
        <article className="stat-card stat-card-accent">
          <span className="stat-label">Completed quests</span>
          <strong>
            {dashboard.progress.completedQuestCount}/
            {dashboard.progress.totalQuestCount}
          </strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Completion</span>
          <strong>{dashboard.progress.completionPercentage}%</strong>
        </article>
      </section>

      <section className="recent-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">RECENT PROGRESS</p>
            <h2>Latest quests</h2>
          </div>
          <Link className="text-link" href="/learning-paths">
            Explore paths →
          </Link>
        </div>

        {dashboard.recentQuests.length === 0 ? (
          <p className="empty-state">
            Complete your first quest to see it here.
          </p>
        ) : (
          <div className="recent-list">
            {dashboard.recentQuests.map((progress) => (
              <article className="recent-item" key={progress.id}>
                <div>
                  <span className="level">{progress.quest.difficulty}</span>
                  <h3>{progress.quest.title}</h3>
                  <p>{progress.quest.learningPath.title}</p>
                </div>
                <strong>+{progress.earnedXp} XP</strong>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
