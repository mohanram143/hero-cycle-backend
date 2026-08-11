import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/authRoutes";
import productRoutes from "./routes/productRoutes";
import orderRoutes from "./routes/orderRoutes";
import wishlistRoutes from "./routes/wishlistRoutes";
import adminRoutes from "./routes/adminRoutes";
import { notFound, errorHandler } from "./middleware/errorHandler";
import { requireDbConnection } from "./middleware/requireDbConnection";
import { isDbConnected } from "./config/db";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

app.get("/api/v1/health", (_req, res) => {
  res.json({
    success: true,
    message: "Hero Cycles API is running",
    dbConnected: isDbConnected(),
    time: new Date().toISOString(),
  });
});

app.use("/api/v1/auth", requireDbConnection, authRoutes);
app.use("/api/v1/products", requireDbConnection, productRoutes);
app.use("/api/v1/orders", requireDbConnection, orderRoutes);
app.use("/api/v1/wishlist", requireDbConnection, wishlistRoutes);
app.use("/api/v1/admin", requireDbConnection, adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
