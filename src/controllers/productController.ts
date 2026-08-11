import { Request, Response } from "express";
import { Product } from "../models/Product";
import { ApiError } from "../utils/ApiError";

export const listProducts = async (req: Request, res: Response) => {
  const { category, search, sort, minPrice, maxPrice, page = "1", limit = "12" } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {};
  if (category && category !== "all") filter.category = category;
  if (search) filter.$text = { $search: search };
  if (minPrice || maxPrice) {
    filter.price = {
      ...(minPrice ? { $gte: Number(minPrice) } : {}),
      ...(maxPrice ? { $lte: Number(maxPrice) } : {}),
    };
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    "price-asc": { price: 1 },
    "price-desc": { price: -1 },
    newest: { createdAt: -1 },
    rating: { rating: -1 },
  };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    meta: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
};

export const getProductBySlug = async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) throw new ApiError(404, "Product not found");
  res.json({ success: true, data: product });
};

export const listCategories = async (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: [
      { slug: "new-launch", label: "New Launch" },
      { slug: "teens", label: "Teens" },
      { slug: "kids", label: "Kids" },
      { slug: "accessories", label: "Accessories" },
    ],
  });
};
