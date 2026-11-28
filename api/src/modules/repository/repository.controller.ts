
import type { Request, Response } from "express";
import { repositoryUrlSchema } from "./repository.schema.js";
import { getRepository } from "./github.service.js";
import { scanRepository } from "./repository.service.js";

export async function analyzeRepository(
  req: Request,
  res: Response
) {
  try {
    const validation = repositoryUrlSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0]?.message ?? "Invalid repository URL",
      });
    }

    const { owner, repo } = validation.data.url;

    const repository = await getRepository(owner, repo);

    return res.status(200).json({
      success: true,
      message: "Repository connected successfully",
      data: repository,
    });
  } catch (error: any) {
    if (error.status === 404) {
      return res.status(404).json({
        success: false,
        message: "Repository not found or is private",
      });
    }

    if (error.status === 403) {
      return res.status(403).json({
        success: false,
        message: "GitHub API rate limit exceeded or access denied",
      });
    }

    console.error("Repository connection error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to connect to GitHub repository",
    });
  }
}


export async function scanRepositoryController(
  req: Request,
  res: Response
) {
  try {
    const validation = repositoryUrlSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0]?.message ?? "Invalid repository URL",
      });
    }

    const { owner, repo } = validation.data.url;

    const result = await scanRepository(owner, repo);

    const { context, ...publicResult } = result;

    return res.status(200).json({
    success: true,
    message: "Repository scan completed",
    data: publicResult,
    });
  } catch (error: any) {
    if (error.status === 404) {
      return res.status(404).json({
        success: false,
        message: "Repository not found or is private",
      });
    }

    if (error.status === 403) {
      return res.status(403).json({
        success: false,
        message: "GitHub API rate limit exceeded or access denied",
      });
    }

    console.error("Repository scan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to scan repository",
    });
  }
}

