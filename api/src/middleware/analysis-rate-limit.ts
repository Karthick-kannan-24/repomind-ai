import rateLimit from "express-rate-limit";

export const analysisRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many analysis requests. Please try again in 15 minutes.",
  },
});
