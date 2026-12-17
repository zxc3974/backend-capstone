import { ApiError } from "../middleware/errorHandler.js";
import { postRepository } from "../repositories/postRepository.js";

export async function getPost(id: string, admin: boolean) {
  const post = await postRepository.find(id);
  if (!post || (!admin && post.status !== "published")) {
    throw new ApiError(404, "POST_NOT_FOUND", "Post not found");
  }
  return post;
}
