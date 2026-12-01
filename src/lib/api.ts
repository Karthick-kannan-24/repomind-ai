import type { AnalysisApiResponse } from "@/types/analysis-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ApiErrorResponse {
  success: false;
  message: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function analyzeRepository(
  repositoryUrl: string
): Promise<AnalysisApiResponse> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/analysis/analyze`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ repositoryUrl }),
  signal: AbortSignal.timeout(130_000),
});

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const errorData = result as ApiErrorResponse | null;

    throw new ApiError(
      errorData?.message ?? "Repository analysis failed.",
      response.status
    );
  }

  return result as AnalysisApiResponse;
}