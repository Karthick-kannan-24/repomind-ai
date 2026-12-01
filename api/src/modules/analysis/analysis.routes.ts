import { Router } from "express";
import { analyzeRepositoryController } from "./analysis.controller.js";
import { analysisRateLimiter } from "../../middleware/analysis-rate-limit.js";

const router = Router();

router.post("/analyze", analysisRateLimiter, analyzeRepositoryController);

export default router;