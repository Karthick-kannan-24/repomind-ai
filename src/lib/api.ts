import type {
  AnalysisApiResponse,
  AnalysisHistoryResponse,
  AnalysisDetailResponse,
  AnalysisJobCreateResponse,
  AnalysisJobsResponse,
  AnalysisJobResponse,
  SecurityOverviewResponse,
} from "@/types/analysis-api";

export interface AuthUser {
  id: string;
  email: string;
  username: string;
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

export interface AnalysisNotification {
  id: string;
  jobId: string;
  type: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  repositoryName: string;
  title: string;
  message: string;
  analysisId: string | null;
  createdAt: string;
  read: boolean;
}

export interface NotificationsResponse {
  success: boolean;
  data: {
    notifications: AnalysisNotification[];
    unreadCount: number;
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function analyzeRepository(
  repositoryUrl: string,
): Promise<AnalysisJobCreateResponse> {
  const response = await fetch("/api/analysis/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ repositoryUrl }),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const errorData = result as ApiErrorResponse | null;

    throw new ApiError(
      errorData?.message ?? "Failed to queue repository analysis.",
      response.status,
    );
  }

  return result as AnalysisJobCreateResponse;
}

async function authRequest(
  endpoint: string,
  method: "GET" | "POST",
  body?: Record<string, string>,
): Promise<AuthResponse> {
  const response = await fetch(`/api/auth/${endpoint}`, {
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

export function signupUser(username: string, email: string, password: string) {
  return authRequest("signup", "POST", { username, email, password });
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

export function changePassword(currentPassword: string, newPassword: string) {
  return authRequest("change-password", "POST", {
    currentPassword,
    newPassword,
  });
}

export function forgotPassword(email: string) {
  return authRequest("forgot-password", "POST", { email });
}

export function resendVerificationEmail(email: string) {
  return authRequest("resend-verification", "POST", { email });
}

export function resetPassword(token: string, newPassword: string) {
  return authRequest("reset-password", "POST", {
    token,
    newPassword,
  });
}

export function validateResetToken(token: string) {
  return authRequest(
    `validate-reset-token?token=${encodeURIComponent(token)}`,
    "GET",
  );
}

export async function getAnalysisHistory(): Promise<AnalysisHistoryResponse> {
  const response = await fetch("/api/analysis", {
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

export async function getSecurityOverview(): Promise<SecurityOverviewResponse> {
  const response = await fetch("/api/analysis/security", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "Failed to retrieve security overview.",
      response.status,
    );
  }

  return result as SecurityOverviewResponse;
}

export async function getAnalysisById(
  id: string,
): Promise<AnalysisDetailResponse> {
  const response = await fetch(`/api/analysis/${encodeURIComponent(id)}`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "Failed to retrieve analysis report.",
      response.status,
    );
  }

  return result as AnalysisDetailResponse;
}

export async function getAnalysisJobs(): Promise<AnalysisJobsResponse> {
  const response = await fetch("/api/analysis/jobs", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "Failed to retrieve analysis jobs.",
      response.status,
    );
  }

  return result as AnalysisJobsResponse;
}

export async function getAnalysisJob(id: string): Promise<AnalysisJobResponse> {
  const response = await fetch(`/api/analysis/jobs/${encodeURIComponent(id)}`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "Failed to retrieve analysis job.",
      response.status,
    );
  }

  return result as AnalysisJobResponse;
}

export async function getNotifications(): Promise<NotificationsResponse> {
  const response = await fetch("/api/notifications", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "Failed to retrieve notifications.",
      response.status,
    );
  }

  return result as NotificationsResponse;
}

export async function markNotificationRead(id: string): Promise<void> {
  const response = await fetch(
    `/api/notifications/${encodeURIComponent(id)}/read`,
    {
      method: "PATCH",
      credentials: "include",
    },
  );

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new ApiError(
      result?.message ?? "Failed to mark notification as read.",
      response.status,
    );
  }
}

export async function markAllNotificationsRead(): Promise<void> {
  const response = await fetch("/api/notifications/read-all", {
    method: "PATCH",
    credentials: "include",
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new ApiError(
      result?.message ?? "Failed to mark notifications as read.",
      response.status,
    );
  }
}

export async function clearNotifications(): Promise<void> {
  const response = await fetch("/api/notifications", {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new ApiError(
      result?.message ?? "Failed to clear notifications.",
      response.status,
    );
  }
}