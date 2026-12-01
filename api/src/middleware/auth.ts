import type { Request, Response, NextFunction } from "express";
import {
  AUTH_COOKIE_NAME,
} from "../config/auth-cookie.js";
import { verifyToken } from "../utils/token.js";

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token || typeof token !== "string") {
    return res.status(401).json({
      success: false,
      error: "Authentication required",
    });
  }

  const userId = verifyToken(token);

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired session",
    });
  }

  req.userId = userId;
  next();
}