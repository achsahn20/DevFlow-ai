import { Router } from "express";
import { loginController, logoutController, meController, refreshController, signupController } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { loginSchema, signupSchema } from "../validators/auth.schemas.js";
import { asyncHandler } from "../utils/async-handler.js";

export const authRouter = Router();

authRouter.post("/signup", validateBody(signupSchema), asyncHandler(signupController));
authRouter.post("/login", validateBody(loginSchema), asyncHandler(loginController));
authRouter.post("/logout", asyncHandler(logoutController));
authRouter.post("/refresh", asyncHandler(refreshController));
authRouter.get("/me", authenticate, asyncHandler(meController));
