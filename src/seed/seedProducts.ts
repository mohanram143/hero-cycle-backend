import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import slugify from "slugify";
import { connectDB } from "../config/db";
import { Product } from "../models/Product";

const products = [
  {
    name: "Sprint Pro X1",
    category: "new-launch",
    price: 24999,
    compareAtPrice: 27999,
    description:
      "A performance road hybrid built for the daily commute and weekend distance rides. Lightweight alloy frame, responsive geometry, and disc brakes for confident stops in any weather.",
    images: ["assets/sprint-pro-x1-1.jpg", "assets/sprint-pro-x1-2.jpg"],
    colors: [{ name: "Matte Black", hex: "#111214" }, { name: "Racing Red", hex: "#C81E2C" }],
    specs: [
      { label: "Frame", value: "6061 Alloy" },
      { label: "Gears", value: "21-Speed Shimano" },
      { label: "Brakes", value: "Dual Disc" },
      { label: "Wheel Size", value: "700C" },
      { label: "Weight", value: "12.4 kg" },
    ],
    features: ["Tubeless-ready rims", "Integrated cable routing", "Hydroformed tubing"],
    sizes: ["S", "M", "L"],
    stock: 24,
    rating: 4.7,
    reviewCount: 128,
    tags: ["road", "hybrid", "commute", "performance"],
  },
  {
    name: "Octane Trail 29",
    category: "new-launch",
    price: 32999,
    description:
      "A trail-ready mountain bike with a 29-inch wheelset for momentum over roots and rock gardens. Front suspension soaks up the chatter so you can stay on the gas.",
    images: ["assets/octane-trail-29-1.jpg", "assets/octane-trail-29-2.jpg"],
    colors: [{ name: "Graphite Grey", hex: "#3A3D42" }, { name: "Electric Blue", hex: "#1C5CFF" }],
    specs: [
      { label: "Frame", value: "Butted Alloy" },
      { label: "Suspension", value: "100mm Travel Fork" },
      { label: "Gears", value: "24-Speed" },
      { label: "Wheel Size", value: "29-inch" },
      { label: "Weight", value: "14.1 kg" },
    ],
    features: ["Wide-range cassette", "Tubeless-ready tyres", "Reinforced downtube"],
    sizes: ["M", "L", "XL"],
    stock: 16,
    rating: 4.6,
    reviewCount: 74,
    tags: ["mountain", "trail", "off-road"],
  },
  {
    name: "Kyoto Urban Step",
    category: "new-launch",
    price: 18999,
    description:
      "A step-through city bike designed for effortless everyday riding — errands, campus, or the last mile to the metro. Upright geometry keeps you comfortable in traffic.",
    images: ["assets/kyoto-urban-step-1.jpg", "assets/kyoto-urban-step-2.jpg"],
    colors: [{ name: "Sage Green", hex: "#7C8C6B" }, { name: "Cream", hex: "#E9E2D2" }],
    specs: [
      { label: "Frame", value: "Step-through Alloy" },
      { label: "Gears", value: "7-Speed" },
      { label: "Brakes", value: "V-Brake" },
      { label: "Wheel Size", value: "700C" },
      { label: "Weight", value: "13.8 kg" },
    ],
    features: ["Integrated rear rack mounts", "Chain guard", "Puncture-resistant tyres"],
    sizes: ["One Size"],
    stock: 40,
    rating: 4.8,
    reviewCount: 205,
    tags: ["city", "commute", "step-through"],
  },
  {
    name: "Ranger Flex 24",
    category: "teens",
    price: 12999,
    description:
      "Built for riders finding their independence. The Ranger Flex balances a confident frame size with agile handling for school runs and neighbourhood exploring.",
    images: ["assets/ranger-flex-24-1.jpg", "assets/ranger-flex-24-2.jpg"],
    colors: [{ name: "Volt Yellow", hex: "#E8C400" }, { name: "Charcoal", hex: "#26282C" }],
    specs: [
      { label: "Frame", value: "Steel" },
      { label: "Gears", value: "6-Speed" },
      { label: "Wheel Size", value: "24-inch" },
      { label: "Weight", value: "11.6 kg" },
    ],
    features: ["Adjustable saddle height", "Reflective decals", "Chain guard"],
    sizes: ["24-inch"],
    stock: 30,
    rating: 4.5,
    reviewCount: 61,
    tags: ["teens", "school", "everyday"],
  },
  {
    name: "Toki Street 26",
    category: "teens",
    price: 14499,
    description:
      "Part street, part sport — Toki brings a lightweight frame and grippy tyres to teen riders who want speed without sacrificing control.",
    images: ["assets/toki-street-26-1.jpg", "assets/toki-street-26-2.jpg"],
    colors: [{ name: "Teal", hex: "#1E7F7A" }, { name: "Matte Black", hex: "#111214" }],
    specs: [
      { label: "Frame", value: "Alloy" },
      { label: "Gears", value: "7-Speed" },
      { label: "Wheel Size", value: "26-inch" },
      { label: "Weight", value: "12.9 kg" },
    ],
    features: ["Front suspension fork", "Alloy rims", "Ergonomic grips"],
    sizes: ["26-inch"],
    stock: 22,
    rating: 4.4,
    reviewCount: 39,
    tags: ["teens", "street", "sport"],
  },
  {
    name: "Bloom Junior 20",
    category: "kids",
    price: 8999,
    description:
      "A first 'big kid' bike with training-wheel compatibility, a low standover height, and colours that make riding to the park the best part of the day.",
    images: ["assets/bloom-junior-20-1.jpg", "assets/bloom-junior-20-2.jpg"],
    colors: [{ name: "Coral Pink", hex: "#F0648C" }, { name: "Sky Blue", hex: "#5FB4E5" }],
    specs: [
      { label: "Frame", value: "Steel" },
      { label: "Wheel Size", value: "20-inch" },
      { label: "Weight", value: "9.8 kg" },
    ],
    features: ["Training wheels included", "Chain guard", "Padded saddle"],
    sizes: ["20-inch"],
    stock: 45,
    rating: 4.9,
    reviewCount: 152,
    tags: ["kids", "first-bike"],
  },
  {
    name: "Lilstar 16",
    category: "kids",
    price: 6499,
    description:
      "Sized for smaller riders just starting out, with a lightweight frame that's easy to handle and confidence-building stability.",
    images: ["assets/lilstar-16-1.jpg", "assets/lilstar-16-2.jpg"],
    colors: [{ name: "Lavender", hex: "#B39DDB" }, { name: "Mint", hex: "#8FD4C1" }],
    specs: [
      { label: "Frame", value: "Steel" },
      { label: "Wheel Size", value: "16-inch" },
      { label: "Weight", value: "8.2 kg" },
    ],
    features: ["Training wheels included", "Streamers & bell", "Low step-over frame"],
    sizes: ["16-inch"],
    stock: 38,
    rating: 4.8,
    reviewCount: 97,
    tags: ["kids", "first-bike"],
  },
  {
    name: "Aero Helmet Pro",
    category: "accessories",
    price: 2499,
    description:
      "A ventilated, road-tested helmet with an adjustable fit dial and reflective detailing for low-light visibility.",
    images: ["assets/aero-helmet-pro-1.jpg", "assets/aero-helmet-pro-2.jpg"],
    colors: [{ name: "Matte Black", hex: "#111214" }, { name: "White", hex: "#F4F4F4" }],
    specs: [
      { label: "Shell", value: "In-mould polycarbonate" },
      { label: "Vents", value: "18" },
      { label: "Weight", value: "260 g" },
    ],
    features: ["Dial-fit adjuster", "Removable liner", "Reflective rear panel"],
    sizes: ["S/M", "L/XL"],
    stock: 60,
    rating: 4.6,
    reviewCount: 88,
    tags: ["accessories", "safety", "helmet"],
  },
  {
    name: "Trail Pannier Set",
    category: "accessories",
    price: 1899,
    description:
      "Weatherproof twin panniers with a quick-release mount, sized for commuting essentials or weekend overnight gear.",
    images: ["assets/trail-pannier-1.jpg", "assets/trail-pannier-2.jpg"],
    colors: [{ name: "Olive", hex: "#6B7A4B" }, { name: "Black", hex: "#1A1B1D" }],
    specs: [
      { label: "Capacity", value: "2 x 15L" },
      { label: "Material", value: "600D Ripstop" },
      { label: "Mount", value: "Quick-release hook" },
    ],
    features: ["Reflective trim", "Roll-top closure", "Rack-compatible"],
    sizes: ["One Size"],
    stock: 50,
    rating: 4.5,
    reviewCount: 34,
    tags: ["accessories", "storage", "commute"],
  },
  {
    name: "SmartLock GPS",
    category: "accessories",
    price: 3299,
    description:
      "A U-lock with built-in GPS tracking and tamper alerts, paired to a companion app so you always know where your bike is parked.",
    images: ["assets/smartlock-gps-1.jpg", "assets/smartlock-gps-2.jpg"],
    colors: [{ name: "Black", hex: "#1A1B1D" }],
    specs: [
      { label: "Battery", value: "45 days standby" },
      { label: "Connectivity", value: "Bluetooth + GPS" },
      { label: "Material", value: "Hardened steel shackle" },
    ],
    features: ["Tamper alert", "App-based location history", "Silicone-coated shackle"],
    sizes: ["One Size"],
    stock: 20,
    rating: 4.3,
    reviewCount: 21,
    tags: ["accessories", "security", "smart"],
  },
];

const run = async () => {
  await connectDB();
  await Product.deleteMany({});

  const withSlugs = products.map((p) => ({ ...p, slug: slugify(p.name, { lower: true, strict: true }) }));
  await Product.insertMany(withSlugs);

  console.log(`[seed] Inserted ${withSlugs.length} products.`);
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
