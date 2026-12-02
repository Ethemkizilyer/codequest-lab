import Link from "next/link";
import {
  learningPathDetailResponseSchema,
  type LearningPathDetail,
} from "@codequest/shared";
import { apiClient } from "../../../lib/api-client";

async function loadPath(slug: string): Promise<LearningPathDetail | null> {
  try {
    const response = await apiClient.get(
      `/learning-paths/${encodeURIComponent(slug)}`,
      learningPathDetailResponseSchema,
    );
    return response.data;
  } catch {
    return null;
  }
}

export default async function LearningPathPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const path = await loadPath((await params).slug);

  if (path === null) {
    return (
      <main className="status-shell">
        <p className="eyebrow">404 / PATH NOT FOUND</p>
        <h1>This path has gone off-road.</h1>
        <Link className="primary-button" href="/learning-paths">Browse paths</Link>
      </main>
    );
  }

  return (
    <main className="paths-shell">
      <Link className="back-link" href="/learning-paths">← All learning paths</Link>
      <p className="eyebrow">CODEQUEST LAB / PATH</p>
      <h1>{path.title}</h1>
      <p className="intro">{path.description}</p>
      <section className="quest-list" aria-labelledby="quest-list-title">
        <div className="section-heading">
          <h2 id="quest-list-title">Quests in this path</h2>
          <span className="progress">{path.quests.length} quests</span>
        </div>
        {path.quests.length === 0 ? (
          <p className="empty-state">New quests are being prepared.</p>
        ) : (
          path.quests.map((quest) => (
            <Link className="quest-row" href={`/quests/${quest.id}`} key={quest.id}>
              <span className="quest-number">{String(quest.order).padStart(2, "0")}</span>
              <span>
                <strong>{quest.title}</strong>
                <small>{quest.summary}</small>
              </span>
              <span className="level">{quest.difficulty} · {quest.xp} XP ↗</span>
            </Link>
          ))
        )}
      </section>
    </main>
  );
}
