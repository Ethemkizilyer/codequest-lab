import express from "express";
import { AppError } from "./errors/app-error.js";
import { errorHandler } from "./middleware/error-handler.js";
import { healthRouter } from "./routes/health.routes.js";
import { userRouter } from "./modules/users/user.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";
import { learningPathRouter } from "./modules/learning-paths/learning-path.routes.js";
import { questDetailRouter, questRouter } from "./modules/learning-paths/quest.routes.js";
import { progressRouter } from "./modules/progress/progress.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";
import cors from "cors";
import { env } from "./config/env.js";

export const createApp = () => {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors({ origin: env.WEB_URL, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.use("/api/v1/health", healthRouter);
  app.use("/api/v1/users", userRouter);
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/learning-paths/:learningPathId/quests", questRouter);
  app.use("/api/v1/quests", questDetailRouter);
  app.use("/api/v1", progressRouter);
  app.use("/api/v1", dashboardRouter);
  app.use("/api/v1/learning-paths", learningPathRouter);

  app.use((_request, _response, next) => {
    next(
      new AppError({
        statusCode: 404,
        code: "ROUTE_NOT_FOUND",
        message: "The requested route was not found",
      }),
    );
  });

  app.use(errorHandler);

  return app;
};
