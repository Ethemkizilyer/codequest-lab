import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(100)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain lowercase letters, numbers and hyphens only",
  );

export const createLearningPathSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(500),
  isPublished: z.boolean().default(false),
});

export const updateLearningPathSchema =
  createLearningPathSchema.partial();

export const learningPathSlugParamsSchema = z.object({
  slug: slugSchema,
});

export type CreateLearningPathInput = z.infer<
  typeof createLearningPathSchema
>;

export type UpdateLearningPathInput = z.infer<
  typeof updateLearningPathSchema
>;

export const difficultySchema = z.enum([
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
]);

export const createQuestSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(120),
  summary: z.string().trim().min(10).max(300),
  content: z.string().trim().min(20),
  difficulty: difficultySchema,
  order: z.coerce.number().int().min(1).max(1000),
  xp: z.coerce.number().int().min(1).max(10_000).default(100),
});

export const updateQuestSchema = createQuestSchema.partial();

export const learningPathIdParamsSchema = z.object({
  id: z.string().cuid(),
});
 
export const questLearningPathIdParamsSchema = z.object({
  learningPathId: z.string().cuid(),
});
 
export const questParamsSchema = z.object({
  learningPathId: z.string().cuid(),
  id: z.string().cuid(),
});
export type CreateQuestInput = z.infer<
  typeof createQuestSchema
>;

export type UpdateQuestInput = z.infer<
  typeof updateQuestSchema
>;

export const questIdParamsSchema = z.object({
  questId: z.string().cuid(),
});

export const learningPathSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  isPublished: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const learningPathListResponseSchema = z.object({
  data: z.array(learningPathSummarySchema),
});

export type LearningPathSummary = z.infer<
  typeof learningPathSummarySchema
>;

export type LearningPathListResponse = z.infer<
  typeof learningPathListResponseSchema
>;

export const learningPathDetailSchema =
  learningPathSummarySchema.extend({
    quests: z.array(
      z.object({
        id: z.string(),
        slug: z.string(),
        title: z.string(),
        summary: z.string(),
        difficulty: difficultySchema,
        order: z.number().int(),
        xp: z.number().int().nonnegative(),
      }),
    ),
  });

export const learningPathDetailResponseSchema = z.object({
  data: learningPathDetailSchema,
});

export type LearningPathDetail = z.infer<
  typeof learningPathDetailSchema
>;

export const dashboardSummarySchema = z.object({
  data: z.object({
    user: z.object({
      displayName: z.string(),
      totalXp: z.number().int(),
    }),
    progress: z.object({
      completedQuestCount: z.number().int().nonnegative(),
      totalQuestCount: z.number().int().nonnegative(),
      completionPercentage: z.number().int().min(0).max(100),
    }),
    recentQuests: z.array(
      z.object({
        id: z.string(),
        completedAt: z.string().datetime().nullable(),
        earnedXp: z.number().int().nonnegative(),
        quest: z.object({
          id: z.string(),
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
  }),
});

export type DashboardSummary = z.infer<
  typeof dashboardSummarySchema
>;
export const questContentSchema = z.object({
  id: z.string(),
  learningPathId: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  content: z.string(),
  difficulty: difficultySchema,
  order: z.number().int(),
  xp: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const questListResponseSchema = z.object({
  data: z.array(questContentSchema),
});

export const completeQuestResponseSchema = z.object({
  data: z.object({
    progress: z.object({
      questId: z.string(),
      status: z.enum(["IN_PROGRESS", "COMPLETED"]),
      completedAt: z.string().datetime().nullable(),
      earnedXp: z.number().int().nonnegative(),
    }),
    totalXp: z.number().int().nonnegative(),
    alreadyCompleted: z.boolean(),
  }),
});

export const progressEntrySchema = z.object({
  id: z.string(),
  questId: z.string(),
  status: z.enum(["IN_PROGRESS", "COMPLETED"]),
  completedAt: z.string().datetime().nullable(),
  earnedXp: z.number().int().nonnegative(),
  quest: z.object({
    slug: z.string(),
    title: z.string(),
    difficulty: difficultySchema,
    learningPath: z.object({
      slug: z.string(),
      title: z.string(),
    }),
  }),
});

export const progressListResponseSchema = z.object({
  data: z.array(progressEntrySchema),
});

export type QuestContent = z.infer<typeof questContentSchema>;
export type CompleteQuestResponse = z.infer<typeof completeQuestResponseSchema>;
export type ProgressEntry = z.infer<typeof progressEntrySchema>;
