import { Timestamp } from "firebase-admin/firestore";
import { db } from "../../../config/firebaseConfig.js";
import type { Category, CategoryInput } from "../models/categoryModel.js";

const categories = db.collection("categories");

export const categoryRepository = {
  async create(input: CategoryInput): Promise<Category> {
    const ref = categories.doc();
    const now = Timestamp.now();
    const data = { ...input, createdAt: now, updatedAt: now };
    await ref.create(data);
    return { ...data, id: ref.id };
  },

  async list(): Promise<Category[]> {
    const snapshot = await categories.get();
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Category));
  },

  async find(id: string): Promise<Category | null> {
    const doc = await categories.doc(id).get();
    return doc.exists ? { ...doc.data(), id } as Category : null;
  },

  async update(id: string, input: CategoryInput): Promise<Category | null> {
    const ref = categories.doc(id);
    return db.runTransaction(async tx => {
      const doc = await tx.get(ref);
      if (!doc.exists) return null;
      const changes = { ...input, updatedAt: Timestamp.now() };
      tx.update(ref, changes);
      return { id, ...changes, createdAt: doc.get("createdAt") };
    });
  },

  async remove(id: string) {
    const ref = categories.doc(id);
    return db.runTransaction(async tx => {
      if (!(await tx.get(ref)).exists) return null;
      const posts = db.collection("posts").where("categoryId", "==", id).limit(1);
      if (!(await tx.get(posts)).empty) return "in-use";
      tx.delete(ref);
      return "deleted";
    });
  },
};
