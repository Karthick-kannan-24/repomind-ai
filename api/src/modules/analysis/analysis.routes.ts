
import { Router } from "express";
import { analysisRateLimiter } from "../../middleware/analysis-rate-limit.js";
import { authenticate } from "../../middleware/auth.js";
import {
  analyzeRepositoryController,
  getAnalysisHistoryController,
  getSecurityOverviewController,
  getAnalysisByIdController,
  getAnalysisJobsController,
  getAnalysisJobByIdController,
} from "./analysis.controller.js";

const router = Router();

router.get("/jobs", authenticate, getAnalysisJobsController);
router.get("/jobs/:id", authenticate, getAnalysisJobByIdController);

router.get("/", authenticate, getAnalysisHistoryController);
router.get("/security", authenticate, getSecurityOverviewController);
router.get("/:id", authenticate, getAnalysisByIdController);

router.post(
  "/analyze",
  authenticate,
  analysisRateLimiter,
  analyzeRepositoryController,
);

export default router;