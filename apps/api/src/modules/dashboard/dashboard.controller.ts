import type { Request, Response } from "express";
import { AppError } from "../../errors/app-error.js";
import { getDashboardSummary } from "./dashboard.service.js";

export const getDashboardSummaryController = async (
  request: Request,
  response: Response,
) => {
  const userId = request.auth?.userId;

  if (userId === undefined) {
    throw new AppError({
      statusCode: 401,
      code: "AUTHENTICATION_REQUIRED",
      message: "Authentication is required",
    });
  }

  const dashboard = await getDashboardSummary(userId);

  response.status(200).json({
    data: dashboard,
  });
};