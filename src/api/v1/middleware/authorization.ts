import type { RequestHandler } from "express";
import { ApiError } from "./errorHandler.js";

function authorize(adminOnly: boolean): RequestHandler {
  return (_req, res, next) => {
    if (!res.locals.user) return next(new ApiError(401, "AUTH_REQUIRED", "Sign in required"));
    if (adminOnly && !res.locals.user.admin) {
      return next(new ApiError(403, "FORBIDDEN", "Administrator access required"));
    }
    next();
  };
}

export const requireAdmin = authorize(true);
export const requireUser = authorize(false);
