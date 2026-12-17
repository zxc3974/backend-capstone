import { requireAdmin } from "../middleware/authorization.js";
import { Router } from "express";
import * as controller from "../controllers/categoryController.js";
import { ApiError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validation.js";
import { categorySchema } from "../validations/categoryValidation.js";

const router = Router();
router.param("id", (_req, _res, next, id) => {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    return next(new ApiError(400, "INVALID_ID", "Invalid category ID"));
  }
  next();
});

router.get("/", controller.listCategories);
router.get("/:id", controller.getCategory);
router.post("/", requireAdmin, validateBody(categorySchema), controller.createCategory);
router.put("/:id", requireAdmin, validateBody(categorySchema), controller.updateCategory);
router.delete("/:id", requireAdmin, controller.deleteCategory);

export default router;
