import { Response } from "express";
import { z } from "zod";
import { Review } from "../models/Review";
import { Product } from "../models/Product";
import { User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { AuthRequest } from "../middleware/auth";

export const createReviewSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5),
    title: z.string().min(2),
    body: z.string().min(4),
  }),
  params: z.object({ slug: z.string() }),
});

export const listReviewsForProduct = async (req: AuthRequest, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) throw new ApiError(404, "Product not found");

  const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
};

export const createReview = async (req: AuthRequest, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) throw new ApiError(404, "Product not found");

  const existing = await Review.findOne({ product: product._id, user: req.user!.id });
  if (existing) throw new ApiError(409, "You've already reviewed this product");

  const user = await User.findById(req.user!.id);
  if (!user) throw new ApiError(401, "Session invalid");

  const review = await Review.create({
    product: product._id,
    user: user._id,
    userName: user.name,
    rating: req.body.rating,
    title: req.body.title,
    body: req.body.body,
  });

  const allReviews = await Review.find({ product: product._id });
  const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
  product.rating = Math.round(avgRating * 10) / 10;
  product.reviewCount = allReviews.length;
  await product.save();

  res.status(201).json({ success: true, data: review });
};
