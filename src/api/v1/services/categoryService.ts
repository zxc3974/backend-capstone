import type { CategoryInput } from "../models/categoryModel.js";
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

  async update(id: string, input: CategoryInput) {
    return requireCategory(await categoryRepository.update(id, input));
  },
  async remove(id: string) {
    const result = requireCategory(await categoryRepository.remove(id));
    if (result === "in-use") {
      throw new ApiError(409, "CATEGORY_IN_USE", "Reassign posts before deleting this category");
    }
  },
};
