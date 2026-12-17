import { Router } from "express";
import * as controller from "../controllers/commentController.js";
import { validateBody } from "../middleware/validation.js";
import { validateId } from "../validations/common.js";
import { createSchema, updateSchema } from "../validations/commentValidation.js";

const router = Router();
validateId(router);
router.get("/", controller.listComments);
router.get("/:id", controller.getComment);
router.post("/", validateBody(createSchema), controller.createComment);
router.put("/:id", validateBody(updateSchema), controller.updateComment);
router.delete("/:id", controller.deleteComment);

export default router;
