import { Router } from "express";
import {
  listReviewsForProduct,
  createReview,
  createReviewSchema,
} from "../controllers/reviewController";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router({ mergeParams: true });

router.get("/", asyncHandler(listReviewsForProduct));
router.post("/", requireAuth, validate(createReviewSchema), asyncHandler(createReview));

export default router;
