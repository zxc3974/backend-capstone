import { ApiError } from "../middleware/errorHandler.js";
import { categoryRepository } from "../repositories/categoryRepository.js";

function requireCategory<T>(value: T | null): T {
  if (value === null) throw new ApiError(404, "CATEGORY_NOT_FOUND", "Category not found");
  return value;
}

export const categoryService = {
  create: categoryRepository.create,
  list: categoryRepository.list,
  async get(id: string) {
    return requireCategory(await categoryRepository.find(id));
  },
};
