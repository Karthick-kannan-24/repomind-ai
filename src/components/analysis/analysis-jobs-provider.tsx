
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

import {
  getAnalysisJobs,
  getNotifications,
  markNotificationRead as markNotificationReadApi,
  markAllNotificationsRead as markAllNotificationsReadApi,
  clearNotifications as clearNotificationsApi,
} from "@/lib/api";

import type { AnalysisNotification } from "@/lib/api";
import type { AnalysisJob } from "@/types/analysis-api";

interface AnalysisJobsContextValue {
  jobs: AnalysisJob[];
  isLoading: boolean;
  error: string | null;
  refreshJobs: () => Promise<void>;

  notifications: AnalysisNotification[];
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  clearNotifications: () => Promise<void>;
}

const AnalysisJobsContext =
  createContext<AnalysisJobsContextValue | null>(null);

export function AnalysisJobsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [jobs, setJobs] = useState<AnalysisJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<
    AnalysisNotification[]
  >([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch persistent notifications from the API.
  const refreshNotifications = useCallback(async () => {
    try {
      const response = await getNotifications();

      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unreadCount);
    } catch (err) {
      console.error("Failed to refresh notifications:", err);
    }
  }, []);

  // Fetch analysis jobs.
  const refreshJobs = useCallback(async () => {
    try {
      const response = await getAnalysisJobs();

      setJobs(response.data ?? []);
      setError(null);
    } catch (err) {
      console.error("Failed to refresh analysis jobs:", err);
      setError("Unable to load analysis jobs. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial data loading.
  useEffect(() => {
    void refreshJobs();
    void refreshNotifications();
  }, [refreshJobs, refreshNotifications]);

  const hasActiveJobs = jobs.some(
    (job) =>
      job.status === "PENDING" ||
      job.status === "RUNNING",
  );

  // Poll jobs while analysis is active.
  // Refresh notifications periodically even when no job is active.
  useEffect(() => {
    const interval = setInterval(() => {
      void refreshNotifications();

      if (hasActiveJobs) {
        void refreshJobs();
      }
    }, hasActiveJobs ? 4000 : 15000);

    return () => clearInterval(interval);
  }, [hasActiveJobs, refreshJobs, refreshNotifications]);

  // Mark one notification as read.
  const markNotificationRead = useCallback(
    async (id: string) => {
      await markNotificationReadApi(id);
      await refreshNotifications();
    },
    [refreshNotifications],
  );

  // Mark all notifications as read.
  const markAllNotificationsRead = useCallback(async () => {
    await markAllNotificationsReadApi();
    await refreshNotifications();
  }, [refreshNotifications]);

  // Clear all notifications.
  const clearNotifications = useCallback(async () => {
    await clearNotificationsApi();
    await refreshNotifications();
  }, [refreshNotifications]);

  return (
    <AnalysisJobsContext.Provider
      value={{
        jobs,
        isLoading,
        error,
        refreshJobs,
        notifications,
        unreadCount,
        refreshNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
      }}
    >
      {children}
    </AnalysisJobsContext.Provider>
  );
}

export function useAnalysisJobs() {
  const context = useContext(AnalysisJobsContext);

  if (!context) {
    throw new Error(
      "useAnalysisJobs must be used within AnalysisJobsProvider",
    );
  }

  return context;
}
