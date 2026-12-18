import type { RequestHandler } from "express";
import type { ObjectSchema } from "joi";
import { ApiError } from "./errorHandler.js";

export function validateBody(schema: ObjectSchema): RequestHandler {
  return (req, _res, next) => {
    const { error, value } = schema.required().validate(req.body, {
      abortEarly: false,
      allowUnknown: false,
    });
    if (error) return next(new ApiError(400, "VALIDATION_ERROR", error.message));
    req.body = value;
    next();
  };
}
