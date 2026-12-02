import { progressListResponseSchema, completeQuestResponseSchema } from "@codequest/shared";
import { apiClient } from "../../lib/api-client";
export const fetchProgress = (token: string) => apiClient.get("/me/progress", progressListResponseSchema, token);
export const completeQuest = (questId: string, token: string) => apiClient.post(`/quests/${questId}/complete`, undefined, completeQuestResponseSchema, token);
