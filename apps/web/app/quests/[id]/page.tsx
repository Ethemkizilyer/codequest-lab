"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { completeQuestResponseSchema } from "@codequest/shared";
import { apiClient, getApiErrorMessage } from "../../../lib/api-client";

export default function QuestPage() {
  const { id } = useParams<{ id: string }>();
  const [message, setMessage] = useState("Finish the challenge, then record your progress.");
  const [busy, setBusy] = useState(false);

  const complete = async () => {
    setBusy(true);
    try {
      const result = await apiClient.post(`/quests/${id}/complete`, {}, completeQuestResponseSchema);
      setMessage(result.data.alreadyCompleted ? "Quest already completed." : `Quest complete. Total XP: ${result.data.totalXp}`);
    } catch (error: unknown) {
      setMessage(getApiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="status-shell">
      <Link className="back-link" href="/learning-paths">← Back to paths</Link>
      <p className="eyebrow">CODEQUEST LAB / QUEST</p>
      <h1>Complete this quest.</h1>
      <p className="intro">When you are done, save your progress and keep building your streak.</p>
      <button className="primary-button" disabled={busy} type="button" onClick={complete}>
        {busy ? "Saving..." : "Mark complete →"}
      </button>
      <p className="empty-state">{message}</p>
    </main>
  );
}
