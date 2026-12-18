import type { Timestamp } from "firebase-admin/firestore";

export interface CommentInput {
  postId: string;
  content: string;
}

export interface Comment extends CommentInput {
  id: string;
  authorId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
