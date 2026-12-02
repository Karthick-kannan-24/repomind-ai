import { Router } from "express";
import { analysisRateLimiter } from "../../middleware/analysis-rate-limit.js";
import { authenticate } from "../../middleware/auth.js";
import { analyzeRepositoryController, getAnalysisHistoryController, getAnalysisByIdController } from "./analysis.controller.js";

const router = Router();

router.get(
  "/",
  authenticate,
  getAnalysisHistoryController,
);

router.get(
  "/:id",
  authenticate,
  getAnalysisByIdController,
);

router.post(
  "/analyze",
  authenticate,
  analysisRateLimiter,
  analyzeRepositoryController,
);

export default router;