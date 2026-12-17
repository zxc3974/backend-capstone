import type { RequestHandler } from "express";
import { categoryService } from "../services/categoryService.js";

type CategoryHandler = RequestHandler<{ id: string }>;

export const createCategory: RequestHandler = async (req, res) => {
  const data = await categoryService.create(req.body);
  res.status(201).json({ success: true, data });
};

export const listCategories: RequestHandler = async (_req, res) => {
  res.json({ success: true, data: await categoryService.list() });
};

export const getCategory: CategoryHandler = async (req, res) => {
  res.json({ success: true, data: await categoryService.get(req.params.id) });
};
