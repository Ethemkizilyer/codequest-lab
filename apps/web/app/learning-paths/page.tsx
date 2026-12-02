import {
  learningPathListResponseSchema,
  type LearningPathListResponse,
} from "@codequest/shared";
import Link from "next/link";
import { apiClient } from "../../lib/api-client";

export default async function LearningPathsPage() {
  const response: LearningPathListResponse =
    await apiClient.get(
      "/learning-paths",
      learningPathListResponseSchema,
    );

  return (
    <main className="paths-shell">
      <header className="paths-header">
        <div>
          <p className="eyebrow">CODEQUEST LAB / LEARNING PATHS</p>
          <h1>Choose your next system to build.</h1>
          <p className="paths-intro">
            Follow a practical route from your first endpoint to production
            backend architecture.
          </p>
        </div>
        <Link className="text-link" href="/login">
          Sign in →
        </Link>
      </header>

      {response.data.length === 0 ? (
        <p className="empty-state">No learning paths are available yet.</p>
      ) : (
        <div className="path-grid">
          {response.data.map((learningPath) => (
            <Link
              className="path-card"
              href={`/learning-paths/${learningPath.slug}`}
              key={learningPath.id}
            >
              <span className="path-kicker">PATH / {learningPath.slug}</span>
              <h2>{learningPath.title}</h2>
              <p>{learningPath.description}</p>
              <span className="path-arrow">Explore path ↗</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}