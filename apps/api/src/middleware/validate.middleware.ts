import type { NextFunction, Request, Response } from "express";
import type { AnyZodObject, ZodTypeAny } from "zod";
import { ApiError } from "../utils/api-error.js";

export function validateBody(schema: AnyZodObject | ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(
        new ApiError(400, "VALIDATION_ERROR", "Request body validation failed", {
          issues: result.error.flatten()
        })
      );
    }

    req.body = result.data;
    return next();
  };
}

export function validateQuery(schema: AnyZodObject | ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return next(
        new ApiError(400, "VALIDATION_ERROR", "Request query validation failed", {
          issues: result.error.flatten()
        })
      );
    }

    req.query = result.data;
    return next();
  };
}
