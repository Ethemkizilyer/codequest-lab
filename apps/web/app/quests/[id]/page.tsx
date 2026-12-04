"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  completeQuestResponseSchema,
  questDetailResponseSchema,
  type QuestDetail,
} from "@codequest/shared";
import { apiClient, getApiErrorMessage } from "../../../lib/api-client";
import { useAuth } from "../../../features/auth/auth-context";

export default function QuestPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [quest, setQuest] = useState<QuestDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiClient
      .get(`/quests/${id}`, questDetailResponseSchema)
      .then((response) => {
        setQuest(response.data);
      })
      .catch((err: unknown) => {
        setError(getApiErrorMessage(err));
      });
  }, [id]);

  const complete = async () => {
    setBusy(true);
    setMessage("");
    try {
      const result = await apiClient.post(
        `/quests/${id}/complete`,
        {},
        completeQuestResponseSchema,
      );
      setMessage(
        result.data.alreadyCompleted
          ? "Quest already completed."
          : `Quest complete. Total XP: ${result.data.totalXp}`,
      );
    } catch (err: unknown) {
      setMessage(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error !== null) {
    return (
      <main className="status-shell">
        <p className="eyebrow">404 / QUEST NOT FOUND</p>
        <h1>This quest is missing.</h1>
        <p className="empty-state">{error}</p>
        <Link className="primary-button" href="/learning-paths">
          Browse paths
        </Link>
      </main>
    );
  }

  if (quest === null) {
    return (
      <main className="status-shell">
        <p className="empty-state">Loading quest...</p>
      </main>
    );
  }

  return (
    <main className="path-detail-shell">
      <Link
        className="back-link"
        href={`/learning-paths/${quest.learningPath.slug}`}
      >
        ← {quest.learningPath.title}
      </Link>
      <p className="eyebrow">
        CODEQUEST LAB / {quest.difficulty} / {quest.xp} XP
      </p>
      <h1>{quest.title}</h1>
      <p className="intro">{quest.summary}</p>
      <div className="quest-content">{quest.content}</div>
      {user === null && !isAuthLoading ? (
        <Link className="primary-button" href="/login">
          Sign in to complete →
        </Link>
      ) : (
        <button
          className="primary-button"
          disabled={busy || isAuthLoading}
          type="button"
          onClick={complete}
        >
          {busy ? "Saving..." : "Mark complete →"}
        </button>
      )}
      {message && <p className="empty-state">{message}</p>}
    </main>
  );
}
