
import rateLimit from "express-rate-limit";

export const emailVerificationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many verification requests. Please try again in 15 minutes.",
  },
});
