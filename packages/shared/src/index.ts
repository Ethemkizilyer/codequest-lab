import { z } from "zod";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("codequest-api"),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export {
  registerUserSchema,
  loginUserSchema,
  roleSchema,
  publicUserSchema,
  loginResponseSchema,
  type LoginUserInput,
  type RegisterUserInput,
  type LoginResponse,
} from "./auth.js";

export {
  createLearningPathSchema,
  updateLearningPathSchema,
  learningPathSlugParamsSchema,
  learningPathIdParamsSchema,
  questLearningPathIdParamsSchema,
  questParamsSchema,
  difficultySchema,
  createQuestSchema,
  updateQuestSchema,
  questIdParamsSchema,
  learningPathSummarySchema,
  learningPathListResponseSchema,
  learningPathDetailSchema,
  learningPathDetailResponseSchema,
  dashboardSummarySchema,
  questListResponseSchema,
  completeQuestResponseSchema,
  progressListResponseSchema,
  type LearningPathSummary,
  type LearningPathListResponse,
  type LearningPathDetail,
  type QuestContent,
  type CompleteQuestResponse,
  type ProgressEntry,
  type DashboardSummary,
  type CreateLearningPathInput,
  type UpdateLearningPathInput,
  type CreateQuestInput,
  type UpdateQuestInput,
} from "./content.js";
