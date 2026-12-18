import { requireAdmin } from "../middleware/authorization.js";
import { Router } from "express";
import * as controller from "../controllers/postController.js";
import { validateBody } from "../middleware/validation.js";
import { validateId } from "../validations/common.js";
import { postSchema } from "../validations/postValidation.js";

const router = Router();
validateId(router);
router.get("/", controller.listPosts);
router.get("/:id", controller.readPost);
router.post("/", requireAdmin, validateBody(postSchema), controller.createPost);
router.put("/:id", requireAdmin, validateBody(postSchema), controller.updatePost);
router.delete("/:id", requireAdmin, controller.deletePost);

export default router;
