import { z } from "zod";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("codequest-api"),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export {
  registerUserSchema,
  loginUserSchema,
  publicUserSchema,
  authResponseSchema,
  currentUserResponseSchema,
  type LoginUserInput,
  type RegisterUserInput,
  type PublicUser,
  type AuthResponse,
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
  learningPathDetailResponseSchema,
  questListResponseSchema,
  questDetailResponseSchema,
  questDetailSchema,
  type QuestDetail,
  type LearningPathSummary,
  type LearningPathListResponse,
  type LearningPathDetail,
  type QuestSummary,
  type CreateLearningPathInput,
  type UpdateLearningPathInput,
  type CreateQuestInput,
  type UpdateQuestInput,
} from "./content.js";

export {
  dashboardResponseSchema,
  progressResponseSchema,
  completeQuestResponseSchema,
  type DashboardSummary,
} from "./dashboard.js";
