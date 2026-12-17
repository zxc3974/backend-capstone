import { Timestamp } from "firebase-admin/firestore";
import { db } from "../../../config/firebaseConfig.js";
import type { Post, PostInput } from "../models/postModel.js";
import { ApiError } from "../middleware/errorHandler.js";

const posts = db.collection("posts");
const categories = db.collection("categories");

export const postRepository = {
  async create(input: PostInput, authorId: string): Promise<Post> {
    const ref = posts.doc();
    return db.runTransaction(async tx => {
      if (!(await tx.get(categories.doc(input.categoryId))).exists) {
        throw new ApiError(404, "CATEGORY_NOT_FOUND", "Category not found");
      }
      const now = Timestamp.now();
      const data = { ...input, authorId, createdAt: now, updatedAt: now };
      tx.create(ref, data);
      return { ...data, id: ref.id };
    });
  },

  async find(id: string): Promise<Post | null> {
    const doc = await posts.doc(id).get();
    return doc.exists ? { ...doc.data(), id } as Post : null;
  },
};
