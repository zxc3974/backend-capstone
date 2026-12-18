import { ApiError } from "../middleware/errorHandler.js";
import type { Actor } from "../middleware/authentication.js";

export function requireCommentOwner(actor: Actor, authorId: string) {
  if (!actor.admin && actor.uid !== authorId) {
    throw new ApiError(403, "FORBIDDEN", "Only the author or an administrator can change this comment");
  }
}
