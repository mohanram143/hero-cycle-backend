import { Response } from "express";
import { z } from "zod";
import { User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens";
import { AuthRequest } from "../middleware/auth";

const REFRESH_COOKIE = "hc_refresh_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

const issueSession = (res: Response, user: { id: string; role: "customer" | "admin" }) => {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id, role: user.role });
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
  return accessToken;
};

export const register = async (req: AuthRequest, res: Response) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, "An account with this email already exists");

  // Local/dev convenience: emails listed in ADMIN_EMAILS are promoted to
  // the "admin" role automatically on sign-up, so you can reach /admin
  // without touching the database by hand. Leave ADMIN_EMAILS unset in
  // any environment where that's not desirable (e.g. production).
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const role = adminEmails.includes(email.toLowerCase()) ? "admin" : "customer";

  const user = await User.create({ name, email, password, role });
  const accessToken = issueSession(res, { id: user.id, role: user.role });

  res.status(201).json({
    success: true,
    data: {
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    },
  });
};

export const login = async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const accessToken = issueSession(res, { id: user.id, role: user.role });
  res.json({
    success: true,
    data: {
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    },
  });
};

export const refresh = async (req: AuthRequest, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw new ApiError(401, "Session expired, please sign in again");

  try {
    const payload = verifyRefreshToken(token);
    const accessToken = issueSession(res, { id: payload.sub, role: payload.role });
    res.json({ success: true, data: { accessToken } });
  } catch {
    throw new ApiError(401, "Session expired, please sign in again");
  }
};

export const logout = async (_req: AuthRequest, res: Response) => {
  res.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
  res.json({ success: true, message: "Signed out" });
};

export const me = async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?.id);
  if (!user) throw new ApiError(404, "User not found");
  res.json({
    success: true,
    data: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
};
