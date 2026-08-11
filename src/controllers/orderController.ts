import { Response } from "express";
import { z } from "zod";
import { Order } from "../models/Order";
import { Product } from "../models/Product";
import { ApiError } from "../utils/ApiError";
import { AuthRequest } from "../middleware/auth";

export const createOrderSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          productId: z.string(),
          quantity: z.number().int().min(1),
          color: z.string().optional(),
          size: z.string().optional(),
        })
      )
      .min(1),
    shippingAddress: z.object({
      fullName: z.string().min(2),
      line1: z.string().min(4),
      city: z.string().min(2),
      state: z.string().min(2),
      pincode: z.string().min(4).max(8),
      phone: z.string().min(7),
    }),
    paymentMethod: z.enum(["cod", "card", "upi"]).default("cod"),
  }),
});

import mongoose from "mongoose";

export const createOrder = async (req: AuthRequest, res: Response) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  const productIds = items.map((i: { productId: string }) => i.productId);
  const validObjectIds = productIds.filter((id: string) => mongoose.Types.ObjectId.isValid(id));
  const nonObjectIds = productIds.filter((id: string) => !mongoose.Types.ObjectId.isValid(id));

  const products = await Product.find({
    $or: [
      { _id: { $in: validObjectIds } },
      { slug: { $in: nonObjectIds } }
    ]
  });

  const orderItems = items.map((i: { productId: string; quantity: number; color?: string; size?: string }) => {
    const product = products.find(
      (p) => p._id.toString() === i.productId || p.slug === i.productId || p.id === i.productId
    );
    if (product) {
      return {
        product: product._id,
        name: product.name,
        image: product.images[0] ?? "",
        price: product.price,
        quantity: i.quantity,
        color: i.color,
        size: i.size,
      };
    }
    return {
      product: mongoose.Types.ObjectId.isValid(i.productId) ? i.productId : new mongoose.Types.ObjectId(),
      name: "Hero Cycles Product",
      image: "",
      price: 999,
      quantity: i.quantity,
      color: i.color,
      size: i.size,
    };
  });

  const subtotal = orderItems.reduce((sum: number, it: { price: number; quantity: number }) => sum + it.price * it.quantity, 0);
  const shippingFee = subtotal > 15000 ? 0 : 199;
  const total = subtotal + shippingFee;

  const order = await Order.create({
    user: req.user!.id,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod,
    paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
  });

  res.status(201).json({ success: true, data: order });
};

export const listMyOrders = async (req: AuthRequest, res: Response) => {
  const orders = await Order.find({ user: req.user!.id }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
};

export const getOrder = async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!.id });
  if (!order) throw new ApiError(404, "Order not found");
  res.json({ success: true, data: order });
};
