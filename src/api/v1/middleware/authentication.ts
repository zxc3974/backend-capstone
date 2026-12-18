import type { RequestHandler } from "express";
import { getAuth } from "firebase-admin/auth";
import { ApiError } from "./errorHandler.js";

export interface Actor {
  uid: string;
  admin: boolean;
}

export const authenticate: RequestHandler = async (req, res, next) => {
  const header = req.get("authorization");
  if (header === undefined) return next();
  const token = /^Bearer ([^\s]+)$/i.exec(header)?.[1];
  const invalid = new ApiError(401, "INVALID_TOKEN", "Invalid or expired Firebase ID token");
  if (!token) return next(invalid);
  try {
    const claims = await getAuth().verifyIdToken(token);
    res.locals.user = { uid: claims.uid, admin: claims.admin === true } satisfies Actor;
  } catch {
    return next(invalid);
  }
  next();
};
