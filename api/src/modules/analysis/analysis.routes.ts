import { Router } from "express";
import { analyzeRepositoryController } from "./analysis.controller.js";
import { analysisRateLimiter } from "../../middleware/analysis-rate-limit.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.post(
  "/analyze",
  authenticate,
  analysisRateLimiter,
  analyzeRepositoryController,
);

export default router;