import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  slug: string;
  category: "new-launch" | "teens" | "kids" | "accessories";
  price: number;
  compareAtPrice?: number;
  description: string;
  images: string[];
  colors: { name: string; hex: string }[];
  specs: { label: string; value: string }[];
  features: string[];
  sizes: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  modelUrl?: string;
  tags: string[];
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: {
      type: String,
      enum: ["new-launch", "teens", "kids", "accessories"],
      required: true,
    },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    description: { type: String, required: true },
    images: { type: [String], default: [] },
    colors: {
      type: [{ name: String, hex: String }],
      default: [],
    },
    specs: {
      type: [{ label: String, value: String }],
      default: [],
    },
    features: { type: [String], default: [] },
    sizes: { type: [String], default: [] },
    stock: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5 },
    reviewCount: { type: Number, default: 0 },
    modelUrl: { type: String },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", description: "text", tags: "text" });

export const Product = mongoose.model<IProduct>("Product", ProductSchema);
