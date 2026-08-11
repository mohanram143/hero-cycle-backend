import { Router } from "express";
import { createOrder, listMyOrders, getOrder, createOrderSchema } from "../controllers/orderController";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.post("/", validate(createOrderSchema), asyncHandler(createOrder));
router.get("/", asyncHandler(listMyOrders));
router.get("/:id", asyncHandler(getOrder));

export default router;
