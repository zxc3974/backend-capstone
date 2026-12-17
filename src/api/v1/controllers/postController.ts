import { ApiError } from "../middleware/errorHandler.js";
import { parseQuery } from "../validations/common.js";
import { postQuery } from "../validations/postValidation.js";
import { getPost } from "../services/postService.js";
import type { RequestHandler } from "express";
import { postRepository } from "../repositories/postRepository.js";

export const createPost: RequestHandler = async (req, res) => {
  const data = await postRepository.create(req.body, res.locals.user.uid);
  res.status(201).json({ success: true, data });
};

export const readPost: RequestHandler<{ id: string }> = async (req, res) => {
  const data = await getPost(req.params.id, res.locals.user?.admin === true);
  res.json({ success: true, data });
};

export const updatePost: RequestHandler<{ id: string }> = async (req, res) => {
  const data = await postRepository.update(req.params.id, req.body);
  res.json({ success: true, data });
};

export const deletePost: RequestHandler<{ id: string }> = async (req, res) => {
  await postRepository.remove(req.params.id);
  res.sendStatus(204);
};

export const listPosts: RequestHandler = async (req, res) => {
  const query = parseQuery(postQuery, req.query);
  if (!res.locals.user?.admin) {
    if (query.status === "draft") throw new ApiError(403, "FORBIDDEN", "Drafts require administrator access");
    query.status = "published";
  }
  const page = await postRepository.list(query);
  res.json({ success: true, ...page });
};
