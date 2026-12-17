import type { Timestamp } from "firebase-admin/firestore";

export interface CategoryInput {
  name: string;
  description: string;
}

export interface Category extends CategoryInput {
  id: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
