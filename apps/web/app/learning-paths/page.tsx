import {
  learningPathListResponseSchema,
  type LearningPathListResponse,
} from "@codequest/shared";
import { apiClient } from "../../lib/api-client";

export default async function LearningPathsPage() {
  const response: LearningPathListResponse =
    await apiClient.get(
      "/learning-paths",
      learningPathListResponseSchema,
    );

  return (
    <main>
      <h1>Learning Paths</h1>

      {response.data.length === 0 ? (
        <p>No learning paths are available yet.</p>
      ) : (
        <ul>
          {response.data.map((learningPath) => (
            <li key={learningPath.id}>
              <h2>{learningPath.title}</h2>
              <p>{learningPath.description}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}