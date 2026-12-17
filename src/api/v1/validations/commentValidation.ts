import Joi from "joi";
import { documentId } from "./common.js";

const content = Joi.string().trim().max(3000).required();
export const createSchema = Joi.object({ content, postId: documentId.required() });
export const updateSchema = Joi.object({ content });
export const commentQuery = Joi.object<{ postId?: string }>({ postId: documentId });
