import type { Request, Response, NextFunction } from "express";
import { AUTH_COOKIE_NAME } from "../config/auth-cookie.js";
import { prisma } from "../config/database.js";
import { verifyToken } from "../utils/token.js";

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export async function authenticate(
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

  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired session",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        tokenVersion: true,
      },
    });

    if (!user || user.tokenVersion !== payload.tokenVersion) {
      return res.status(401).json({
        success: false,
        error: "Session expired. Please sign in again.",
      });
    }

    req.userId = user.id;
    return next();
  } catch {
    return res.status(500).json({
      success: false,
      error: "Unable to verify authentication",
    });
  }
}