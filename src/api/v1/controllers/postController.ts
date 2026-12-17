import type { RequestHandler } from "express";
import { postRepository } from "../repositories/postRepository.js";

export const createPost: RequestHandler = async (req, res) => {
  const data = await postRepository.create(req.body, res.locals.user.uid);
  res.status(201).json({ success: true, data });
};
