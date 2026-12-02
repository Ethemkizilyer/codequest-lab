import {
  learningPathListResponseSchema,
  type LearningPathListResponse,
} from "@codequest/shared";
import { apiClient } from "../../lib/api-client";

export default async function LearningPathsPage() {
  let response: LearningPathListResponse | null = null;
  try {
    response = await apiClient.get(
      "/learning-paths",
      learningPathListResponseSchema,
    );
  } catch {
    return (
      <main className="status-shell">
        <p className="eyebrow">CODEQUEST LAB / PATHS</p>
        <h1>Paths are temporarily offline.</h1>
        <p className="intro">The API could not be reached. Start it and refresh this page.</p>
      </main>
    );
  }

  return (
    <main className="paths-shell">
      <p className="eyebrow">CODEQUEST LAB / PATHS</p>
      <h1>Choose your next path.</h1>

      {response.data.length === 0 ? (
        <p className="empty-state">No learning paths are available yet.</p>
      ) : (
        <div className="path-grid">
          {response.data.map((learningPath) => (
            <article className="path-card" key={learningPath.id}>
              <h2>{learningPath.title}</h2>
              <p>{learningPath.description}</p>
              <a className="text-button" href={`/learning-paths/${learningPath.slug}`}>
                Explore path ↗
              </a>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}