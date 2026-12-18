import type { Timestamp } from "firebase-admin/firestore";

export interface PostInput {
  title: string;
  content: string;
  categoryId: string;
  status: "draft" | "published";
}

export interface Post extends PostInput {
  id: string;
  authorId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface PostQuery {
  limit: number;
  cursor?: string;
  categoryId?: string;
  status?: PostInput["status"];
}
