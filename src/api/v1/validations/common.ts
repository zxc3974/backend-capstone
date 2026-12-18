import Joi from "joi";
import type { Router } from "express";
import { ApiError } from "../middleware/errorHandler.js";

export const documentId = Joi.string().pattern(/^[a-zA-Z0-9_-]{1,128}$/);

export function validateId(router: Router) {
  router.param("id", (_req, _res, next, id) => {
    next(documentId.validate(id).error ? new ApiError(400, "INVALID_ID", "Invalid ID") : undefined);
  });
}

export function parseQuery<T>(schema: Joi.ObjectSchema<T>, query: unknown): T {
  const { value, error } = schema.validate(query);
  if (error) throw new ApiError(400, "INVALID_QUERY", error.message);
  return value;
}
