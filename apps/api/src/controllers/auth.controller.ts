import type { Request, Response } from "express";
import { getRefreshCookieName, getCurrentUser, loginUser, logoutUser, refreshUserSession, signupUser } from "../services/auth.service.js";
import { sendSuccess } from "../utils/response.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { ApiError } from "../utils/api-error.js";

export async function signupController(req: Request, res: Response) {
  const result = await signupUser(
    req.body,
    res,
    req.headers["user-agent"],
    req.ip
  );

  sendSuccess(res, result, undefined, 201);
}

export async function loginController(req: Request, res: Response) {
  const result = await loginUser(
    req.body,
    res,
    req.headers["user-agent"],
    req.ip
  );

  sendSuccess(res, result);
}

export async function logoutController(req: Request, res: Response) {
  await logoutUser(req.cookies[getRefreshCookieName()], res);
  res.status(204).send();
}

export async function refreshController(req: Request, res: Response) {
  const result = await refreshUserSession(req.cookies[getRefreshCookieName()], res);
  sendSuccess(res, result);
}

export async function meController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const result = await getCurrentUser(req.auth.id);
  sendSuccess(res, result);
}
