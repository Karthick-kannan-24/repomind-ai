import type { AnalysisApiResponse,
  AnalysisHistoryResponse,
  AnalysisDetailResponse,
} from "@/types/analysis-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface AuthUser {
  id: string;
  email: string;
  createdAt: string;
}

interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  error?: string;
  message?: string;
}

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
  credentials: "include",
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

async function authRequest(
  endpoint: string,
  method: "GET" | "POST",
  body?: Record<string, string>,
): Promise<AuthResponse> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      result?.error ?? result?.message ?? "Authentication failed.",
      response.status,
    );
  }

  return result as AuthResponse;
}

export function signupUser(email: string, password: string) {
  return authRequest("signup", "POST", { email, password });
}

export function signinUser(email: string, password: string) {
  return authRequest("login", "POST", { email, password });
}

export function getCurrentUser() {
  return authRequest("me", "GET");
}

export function logoutUser() {
  return authRequest("logout", "POST");
}

export function changePassword(
  currentPassword: string,
  newPassword: string,
) {
  return authRequest("change-password", "POST", {
    currentPassword,
    newPassword,
  });
}

export async function getAnalysisHistory(): Promise<AnalysisHistoryResponse> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/analysis`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "Failed to retrieve analysis history.",
      response.status,
    );
  }

  return result as AnalysisHistoryResponse;
}

export async function getAnalysisById(
  id: string,
): Promise<AnalysisDetailResponse> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(
    `${API_URL}/api/analysis/${encodeURIComponent(id)}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "Failed to retrieve analysis report.",
      response.status,
    );
  }

  return result as AnalysisDetailResponse;
}