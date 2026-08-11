import { Router } from "express";
import {
  adminListProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  upsertProductSchema,
} from "../controllers/adminProductController";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth, requireAdmin);
router.get("/products", asyncHandler(adminListProducts));
router.post("/products", validate(upsertProductSchema), asyncHandler(adminCreateProduct));
router.put("/products/:id", asyncHandler(adminUpdateProduct));
router.delete("/products/:id", asyncHandler(adminDeleteProduct));

export default router;
