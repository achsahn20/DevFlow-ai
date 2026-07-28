import type { NextFunction, Response } from "express";
import { verifyAccessToken } from "../utils/jwt.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { ApiError } from "../utils/api-error.js";

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return next(new ApiError(401, "UNAUTHORIZED", "Missing access token"));
  }

  try {
    const token = header.slice("Bearer ".length);
    const payload = verifyAccessToken(token);
    req.auth = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    return next(new ApiError(401, "EXPIRED_TOKEN", "Access token is invalid or expired"));
  }
}
