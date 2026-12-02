import {
  learningPathDetailResponseSchema,
  type LearningPathDetail,
} from "@codequest/shared";
import Link from "next/link";
import { apiClient } from "../../../lib/api-client";

type LearningPathPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function LearningPathPage({
  params,
}: LearningPathPageProps) {
  const { slug } = await params;
  const response: { data: LearningPathDetail } = await apiClient.get(
    `/learning-paths/${slug}`,
    learningPathDetailResponseSchema,
  );
  const learningPath = response.data;

  return (
    <main className="path-detail-shell">
      <Link className="back-link" href="/learning-paths">
        ← All learning paths
      </Link>
      <header className="path-detail-header">
        <p className="eyebrow">PATH / {learningPath.slug}</p>
        <h1>{learningPath.title}</h1>
        <p>{learningPath.description}</p>
      </header>

      <section aria-labelledby="quest-list-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">QUEST BOARD</p>
            <h2 id="quest-list-heading">Build in sequence.</h2>
          </div>
          <span className="progress">{learningPath.quests.length} quests</span>
        </div>

        <div className="quest-list">
          {learningPath.quests.map((quest) => (
            <article className="quest-row" key={quest.id}>
              <span className="quest-order">0{quest.order}</span>
              <div className="quest-copy">
                <span className="level">{quest.difficulty}</span>
                <h3>{quest.title}</h3>
                <p>{quest.summary}</p>
              </div>
              <strong>{quest.xp} XP</strong>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
