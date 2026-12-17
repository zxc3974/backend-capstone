import type { Actor } from "../middleware/authentication.js";
import { requireCommentOwner } from "../services/commentService.js";
import { Timestamp, type Transaction } from "firebase-admin/firestore";
import { db } from "../../../config/firebaseConfig.js";
import type { Comment, CommentInput } from "../models/commentModel.js";
import { ApiError } from "../middleware/errorHandler.js";

const comments = db.collection("comments");
const posts = db.collection("posts");

async function requirePublished(tx: Transaction, id: string) {
  const post = await tx.get(posts.doc(id));
  if (!post.exists || post.get("status") !== "published") {
    throw new ApiError(404, "POST_NOT_FOUND", "Published post not found");
  }
}

export const commentRepository = {
  async create(input: CommentInput, authorId: string): Promise<Comment> {
    const ref = comments.doc();
    return db.runTransaction(async tx => {
      await requirePublished(tx, input.postId);
      const now = Timestamp.now();
      const data = { ...input, authorId, createdAt: now, updatedAt: now };
      tx.create(ref, data);
      return { ...data, id: ref.id };
    });
  },

  async find(id: string, admin: boolean) {
    return db.runTransaction(async tx => {
      const doc = await tx.get(comments.doc(id));
      if (!doc.exists) throw new ApiError(404, "COMMENT_NOT_FOUND", "Comment not found");
      if (!admin) await requirePublished(tx, doc.get("postId"));
      return { ...doc.data(), id } as Comment;
    });
  },

  async list(admin: boolean, postId?: string) {
    return db.runTransaction(async tx => {
      const query = postId ? comments.where("postId", "==", postId) : comments;
      const { docs } = await tx.get(query);
      const data = docs.map(doc => ({ ...doc.data(), id: doc.id } as Comment));
      if (admin || !data.length) return data;
      const ids = new Set(data.map(item => item.postId));
      const parents = await tx.getAll(...Array.from(ids, id => posts.doc(id)));
      const visible = new Set(parents.filter(p => p.exists && p.get("status") === "published").map(p => p.id));
      return data.filter(item => visible.has(item.postId));
    });
  },

  async change(id: string, actor: Actor, action: { type: "delete" } | { type: "edit"; content: string }) {
    const ref = comments.doc(id);
    return db.runTransaction(async tx => {
      const doc = await tx.get(ref);
      if (!doc.exists) throw new ApiError(404, "COMMENT_NOT_FOUND", "Comment not found");
      if (!actor.admin) await requirePublished(tx, doc.get("postId"));
      requireCommentOwner(actor, doc.get("authorId"));
      if (action.type === "delete") {
        tx.delete(ref);
        return null;
      }
      const changes = { content: action.content, updatedAt: Timestamp.now() };
      tx.update(ref, changes);
      return { ...doc.data(), ...changes, id } as Comment;
    });
  },
};
