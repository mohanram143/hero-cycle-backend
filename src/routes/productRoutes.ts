import { Router } from "express";
import { listProducts, getProductBySlug, listCategories } from "../controllers/productController";
import reviewRoutes from "./reviewRoutes";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get("/", asyncHandler(listProducts));
router.get("/categories", asyncHandler(listCategories));
router.get("/:slug", asyncHandler(getProductBySlug));
router.use("/:slug/reviews", reviewRoutes);

export default router;
