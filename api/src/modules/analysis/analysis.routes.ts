
import { Router } from "express";
import { analyzeRepositoryController } from "./analysis.controller.js";

const router = Router();

router.post("/analyze", analyzeRepositoryController);

export default router;
