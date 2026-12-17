import type { ErrorRequestHandler, RequestHandler } from "express";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new ApiError(404, "NOT_FOUND", "Route not found"));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  let error = new ApiError(500, "INTERNAL_ERROR", "Internal server error");
  if (err instanceof ApiError) error = err;
  else if (err?.type === "entity.parse.failed")
    error = new ApiError(400, "INVALID_JSON", "Malformed JSON");
  else if (err?.type === "entity.too.large")
    error = new ApiError(413, "BODY_TOO_LARGE", "Request body too large");
  else if (err?.status >= 400 && err.status < 500 && Number.isInteger(err.status))
    error = new ApiError(err.status, "INVALID_REQUEST", "Invalid request");

  res.status(error.status).json({
    success: false,
    message: error.message,
    error: { code: error.code },
  });
};
