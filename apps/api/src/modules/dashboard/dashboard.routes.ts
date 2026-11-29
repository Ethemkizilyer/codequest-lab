import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { getDashboardSummaryController } from "./dashboard.controller.js";

export const dashboardRouter = Router();

dashboardRouter.get(
  "/me/dashboard",
  authenticate,
  getDashboardSummaryController,
);