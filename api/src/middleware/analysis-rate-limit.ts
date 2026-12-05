import rateLimit from "express-rate-limit";
import type { AuthenticatedRequest } from "./auth.js";

export const analysisRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  // This route runs after authentication.
  // Rate-limit each authenticated user independently.
  keyGenerator: (req) =>
  (req as AuthenticatedRequest).userId ?? "unknown-user",

  message: {
    success: false,
    error: "Too many analysis requests. Please try again in 15 minutes.",
  },
});