
import express from "express";
import cors from "cors";
import helmet from "helmet";
import repositoryRoutes from "./modules/repository/repository.routes.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "RepoMind AI API is running",
  });
});

app.use("/api/repositories", repositoryRoutes);

export default app;
