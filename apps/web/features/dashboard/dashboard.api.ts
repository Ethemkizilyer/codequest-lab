import {
  dashboardSummarySchema,
  type DashboardSummary,
} from "@codequest/shared";
import { apiClient } from "../../lib/api-client";

export const fetchDashboard = (
  accessToken: string,
): Promise<DashboardSummary> => {
  return apiClient.get(
    "/me/dashboard",
    dashboardSummarySchema,
    accessToken,
  );
};
