
import { Router } from "express";
import {
  analyzeRepository,
  scanRepositoryController,
} from "./repository.controller.js";

const router = Router();

router.post("/connect", analyzeRepository);
router.post("/scan", scanRepositoryController);

export default router;
