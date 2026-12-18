import type { PostQuery } from "../models/postModel.js";
import Joi from "joi";
import { documentId } from "./common.js";

export const postSchema = Joi.object({
  title: Joi.string().trim().max(200).required(),
  content: Joi.string().trim().max(50000).required(),
  categoryId: documentId.required(),
  status: Joi.string().valid("draft", "published").default("draft"),
});

export const postQuery = Joi.object<PostQuery>({
  limit: Joi.number().integer().min(1).max(100).default(10),
  cursor: documentId,
  categoryId: documentId,
  status: Joi.string().valid("draft", "published"),
});
