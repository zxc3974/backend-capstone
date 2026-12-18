import type { RequestHandler } from "express";
import { commentRepository } from "../repositories/commentRepository.js";
import { commentQuery } from "../validations/commentValidation.js";
import { parseQuery } from "../validations/common.js";

type CommentHandler = RequestHandler<{ id: string }>;

export const createComment: RequestHandler = async (req, res) => {
  const data = await commentRepository.create(req.body, res.locals.user.uid);
  res.status(201).json({ success: true, data });
};

export const listComments: RequestHandler = async (req, res) => {
  const { postId } = parseQuery(commentQuery, req.query);
  const data = await commentRepository.list(res.locals.user?.admin === true, postId);
  res.json({ success: true, data });
};

export const getComment: CommentHandler = async (req, res) => {
  const data = await commentRepository.find(req.params.id, res.locals.user?.admin === true);
  res.json({ success: true, data });
};

export const updateComment: CommentHandler = async (req, res) => {
  const data = await commentRepository.change(req.params.id, res.locals.user, {
    type: "edit", content: req.body.content,
  });
  res.json({ success: true, data });
};

export const deleteComment: CommentHandler = async (req, res) => {
  await commentRepository.change(req.params.id, res.locals.user, { type: "delete" });
  res.sendStatus(204);
};
