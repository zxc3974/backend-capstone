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
};
