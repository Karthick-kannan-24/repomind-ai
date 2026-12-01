
import { z } from "zod";

const githubUrlSchema = z
  .string()
  .trim()
  .min(1, "Repository URL is required")
  .max(500, "Repository URL is too long")
  .url("Please enter a valid URL")
  .refine((value) => {
    try {
      const parsed = new URL(value);
      const rawPath = value.split("github.com")[1]?.split(/[?#]/)[0] ?? "";
      const parts = rawPath.split("/").filter(Boolean);

      return (
        parsed.protocol === "https:" &&
        parsed.hostname === "github.com" &&
        !parsed.username &&
        !parsed.password &&
        !parsed.search &&
        !parsed.hash &&
        !rawPath.includes("//") &&
        parts.length === 2 &&
        !parts.some((part) => part === "." || part === "..") &&
        /^[a-zA-Z0-9-]+$/.test(parts[0] ?? "") &&
        /^[a-zA-Z0-9._-]+$/.test(parts[1] ?? "")
      );
    } catch {
      return false;
    }
  }, "Enter a valid public GitHub repository URL");

export const repositoryUrlSchema = z.object({
  url: githubUrlSchema.transform((value) => {
    const parsed = new URL(value);
    const [owner, rawRepo] = parsed.pathname.split("/").filter(Boolean);

    return {
      owner,
      repo: rawRepo!.replace(/\.git$/, ""),
    };
  }),
});

export type RepositoryInput = z.infer<
  typeof repositoryUrlSchema
>;
