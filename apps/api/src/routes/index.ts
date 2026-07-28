import { Router } from "express";
import { aiRouter } from "./ai.routes.js";
import { analyticsRouter } from "./analytics.routes.js";
import { authRouter } from "./auth.routes.js";
import { projectRouter } from "./project.routes.js";
import { taskRouter } from "./task.routes.js";
import { workspaceRouter } from "./workspace.routes.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      name: "DevFlow AI API",
      status: "ok"
    }
  });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/workspaces", workspaceRouter);
apiRouter.use(projectRouter);
apiRouter.use(taskRouter);
apiRouter.use("/ai", aiRouter);
apiRouter.use(analyticsRouter);
