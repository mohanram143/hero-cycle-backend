import { Response } from "express";
import { z } from "zod";
import slugify from "slugify";
import { Product } from "../models/Product";
import { ApiError } from "../utils/ApiError";
import { AuthRequest } from "../middleware/auth";

export const upsertProductSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    category: z.enum(["new-launch", "teens", "kids", "accessories"]),
    price: z.number().positive(),
    compareAtPrice: z.number().positive().optional(),
    description: z.string().min(10),
    images: z.array(z.string()).default([]),
    colors: z.array(z.object({ name: z.string(), hex: z.string() })).default([]),
    specs: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    features: z.array(z.string()).default([]),
    sizes: z.array(z.string()).default([]),
    stock: z.number().int().min(0).default(0),
    tags: z.array(z.string()).default([]),
  }),
});

export const adminListProducts = async (_req: AuthRequest, res: Response) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json({ success: true, data: products });
};

export const adminCreateProduct = async (req: AuthRequest, res: Response) => {
  const slug = slugify(req.body.name, { lower: true, strict: true });
  const existing = await Product.findOne({ slug });
  if (existing) throw new ApiError(409, "A product with this name already exists");

  const product = await Product.create({ ...req.body, slug });
  res.status(201).json({ success: true, data: product });
};

export const adminUpdateProduct = async (req: AuthRequest, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");

  Object.assign(product, req.body);
  if (req.body.name) product.slug = slugify(req.body.name, { lower: true, strict: true });
  await product.save();

  res.json({ success: true, data: product });
};

export const adminDeleteProduct = async (req: AuthRequest, res: Response) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");
  res.json({ success: true, message: "Product deleted" });
};
