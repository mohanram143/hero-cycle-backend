import { NextFunction, Request, Response } from "express";
import { isDbConnected } from "../config/db";
import { ApiError } from "../utils/ApiError";

/**
 * Guards every data route behind an instant, readable error when MongoDB
 * isn't reachable, instead of letting Mongoose buffer the query and fail
 * ~10 seconds later with a raw driver error like:
 *   "Operation `users.findOne()` buffering timed out after 10000ms"
 */
export const requireDbConnection = (_req: Request, _res: Response, next: NextFunction) => {
  if (!isDbConnected()) {
    return next(
      new ApiError(
        503,
        "Database not connected. Start MongoDB locally (or set MONGO_URI to an Atlas cluster) and try again — see the README."
      )
    );
  }
  next();
};
