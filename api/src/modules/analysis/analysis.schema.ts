
import { z } from "zod";

export const analysisRequestSchema = z.object({
  repositoryUrl: z
    .string()
    .trim()
    .url("Please provide a valid repository URL")
    .refine(
      (url) => {
        try {
          const parsed = new URL(url);

          return (
            parsed.hostname === "github.com" &&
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
