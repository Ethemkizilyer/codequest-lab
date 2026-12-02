"use client";

import { useState } from "react";
import { z } from "zod";
import {
  createLearningPathSchema,
  createQuestSchema,
  learningPathSummarySchema,
  questListResponseSchema,
} from "@codequest/shared";
import { apiClient, getApiErrorMessage } from "../../lib/api-client";

const pathResponseSchema = z.object({ data: learningPathSummarySchema });
const questResponseSchema = z.object({ data: questListResponseSchema.shape.data.element });

export default function AdminPage() {
  const [message, setMessage] = useState("");
  const [path, setPath] = useState({ slug: "", title: "", description: "" });
  const [quest, setQuest] = useState({ pathId: "", slug: "", title: "", summary: "", content: "", order: "1", xp: "100" });

  const createPath = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = createLearningPathSchema.safeParse({ ...path, isPublished: true });
    if (!input.success) { setMessage(input.error.issues[0]?.message ?? "Invalid path"); return; }
    try {
      await apiClient.post("/learning-paths", input.data, pathResponseSchema);
      setMessage("Learning path created.");
    } catch (error: unknown) { setMessage(getApiErrorMessage(error)); }
  };

  const createQuest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = createQuestSchema.safeParse({
      slug: quest.slug, title: quest.title, summary: quest.summary, content: quest.content,
      difficulty: "BEGINNER", order: quest.order, xp: quest.xp,
    });
    if (!input.success) { setMessage(input.error.issues[0]?.message ?? "Invalid quest"); return; }
    try {
      await apiClient.post(`/learning-paths/${quest.pathId}/quests`, input.data, questResponseSchema);
      setMessage("Quest created.");
    } catch (error: unknown) { setMessage(getApiErrorMessage(error)); }
  };

  return (
    <main className="auth-shell">
      <form className="auth-card auth-form" onSubmit={createPath}>
        <p className="eyebrow">CODEQUEST LAB / ADMIN</p>
        <h1>Create a learning path.</h1>
        <input placeholder="Slug" value={path.slug} onChange={(event) => setPath({ ...path, slug: event.target.value })} required />
        <input placeholder="Title" value={path.title} onChange={(event) => setPath({ ...path, title: event.target.value })} required />
        <textarea placeholder="Description" value={path.description} onChange={(event) => setPath({ ...path, description: event.target.value })} required />
        <button className="primary-button" type="submit">Create path →</button>
      </form>
      <form className="auth-card auth-form" onSubmit={createQuest}>
        <h2>Create quest</h2>
        <input placeholder="Learning path ID" value={quest.pathId} onChange={(event) => setQuest({ ...quest, pathId: event.target.value })} required />
        <input placeholder="Quest slug" value={quest.slug} onChange={(event) => setQuest({ ...quest, slug: event.target.value })} required />
        <input placeholder="Title" value={quest.title} onChange={(event) => setQuest({ ...quest, title: event.target.value })} required />
        <input placeholder="Summary" value={quest.summary} onChange={(event) => setQuest({ ...quest, summary: event.target.value })} required />
        <textarea placeholder="Content" value={quest.content} onChange={(event) => setQuest({ ...quest, content: event.target.value })} required />
        <input placeholder="Order" type="number" value={quest.order} onChange={(event) => setQuest({ ...quest, order: event.target.value })} required />
        <input placeholder="XP" type="number" value={quest.xp} onChange={(event) => setQuest({ ...quest, xp: event.target.value })} required />
        <button className="primary-button" type="submit">Create quest →</button>
      </form>
      {message && <p className="form-error">{message}</p>}
    </main>
  );
}
