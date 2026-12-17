import Joi from "joi";
import { documentId } from "./common.js";

export const postSchema = Joi.object({
  title: Joi.string().trim().max(200).required(),
  content: Joi.string().trim().max(50000).required(),
  categoryId: documentId.required(),
  status: Joi.string().valid("draft", "published").default("draft"),
});
