import { Response } from "express";
import { User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { AuthRequest } from "../middleware/auth";

export const getWishlist = async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id).populate("wishlist");
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: user.wishlist });
};

export const addToWishlist = async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw new ApiError(404, "User not found");

  const productId = req.params.productId;
  if (!user.wishlist.some((id) => id.toString() === productId)) {
    user.wishlist.push(productId as unknown as never);
    await user.save();
  }
  res.json({ success: true, data: user.wishlist });
};

export const removeFromWishlist = async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw new ApiError(404, "User not found");

  user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.productId);
  await user.save();
  res.json({ success: true, data: user.wishlist });
};
