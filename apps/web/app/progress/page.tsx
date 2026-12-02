"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { progressResponseSchema } from "@codequest/shared";
import { apiClient, getApiErrorMessage } from "../../lib/api-client";

async function loadProgress() {
  const response = await apiClient.get("/me/progress", progressResponseSchema);
  return response.data;
}

export default function ProgressPage() {
  const [items, setItems] = useState<Awaited<ReturnType<typeof loadProgress>>>([]);
  const [message, setMessage] = useState("Loading progress...");

  useEffect(() => {
    loadProgress()
      .then((progress) => {
        setItems(progress);
        setMessage(progress.length === 0 ? "No completed quests yet." : "");
      })
      .catch((error: unknown) => setMessage(getApiErrorMessage(error)));
  }, []);

  return (
    <main className="paths-shell">
      <p className="eyebrow">CODEQUEST LAB / PROGRESS</p>
      <h1>Your progress.</h1>
      {message && <p className="empty-state">{message}</p>}
      <div className="recent-list">
        {items.map((item) => (
          <article className="recent-item" key={item.id}>
            <div><span className="level">{item.quest.difficulty}</span><h3>{item.quest.title}</h3><p>{item.quest.learningPath.title}</p></div>
            <strong>+{item.earnedXp} XP</strong>
          </article>
        ))}
      </div>
      {items.length === 0 && <Link className="primary-button" href="/learning-paths">Find a quest →</Link>}
    </main>
  );
}
