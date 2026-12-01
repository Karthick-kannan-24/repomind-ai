
import { z } from "zod";

export const analysisRequestSchema = z.object({
  repositoryUrl: z
    .string()
    .trim()
    .max(500, "Repository URL is too long")
    .url("Please provide a valid repository URL")
    .refine(
      (url) => {
        try {
          const parsed = new URL(url);
          const parts = parsed.pathname.split("/").filter(Boolean);

          return (
            parsed.hostname === "github.com" &&
            parts.length === 2 &&
            parsed.protocol === "https:"
          );
        } catch {
          return false;
        }
      },
      {
        message: "Only HTTPS GitHub repository URLs are supported",
      }
    ),
});

export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
