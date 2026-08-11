import { Router } from "express";
import { getWishlist, addToWishlist, removeFromWishlist } from "../controllers/wishlistController";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(getWishlist));
router.post("/:productId", asyncHandler(addToWishlist));
router.delete("/:productId", asyncHandler(removeFromWishlist));

export default router;
