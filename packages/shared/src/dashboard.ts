import { z } from "zod";
import { difficultySchema } from "./content.js";

const dashboardQuestSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  difficulty: difficultySchema,
  learningPath: z.object({
    slug: z.string(),
    title: z.string(),
  }),
});

export const dashboardResponseSchema = z.object({
  data: z.object({
    user: z.object({
      displayName: z.string(),
      totalXp: z.number(),
    }),
    progress: z.object({
      completedQuestCount: z.number(),
      totalQuestCount: z.number(),
      completionPercentage: z.number(),
    }),
    recentQuests: z.array(
      z.object({
        id: z.string(),
        completedAt: z.string().datetime(),
        earnedXp: z.number(),
        quest: dashboardQuestSchema,
      }),
    ),
  }),
});

export const progressResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      questId: z.string(),
      status: z.string(),
      completedAt: z.string().datetime().nullable(),
      earnedXp: z.number(),
      quest: z.object({
        slug: z.string(),
        title: z.string(),
        difficulty: difficultySchema,
        learningPath: z.object({
          slug: z.string(),
          title: z.string(),
        }),
      }),
    }),
  ),
});

export const completeQuestResponseSchema = z.object({
  data: z.object({
    progress: z.object({
      id: z.string(),
      questId: z.string(),
      status: z.string(),
      completedAt: z.string().datetime(),
      earnedXp: z.number(),
    }),
    totalXp: z.number(),
    alreadyCompleted: z.boolean(),
  }),
});

export type DashboardSummary = z.infer<typeof dashboardResponseSchema>["data"];
