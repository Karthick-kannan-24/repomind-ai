
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

import { getAnalysisJobs } from "@/lib/api";
import type { AnalysisJob } from "@/types/analysis-api";

interface AnalysisJobsContextValue {
  jobs: AnalysisJob[];
  isLoading: boolean;
  error: string | null;
  refreshJobs: () => Promise<void>;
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

  const refreshJobs = useCallback(async () => {
    try {
      const response = await getAnalysisJobs();
      setJobs(response.data);
      setError(null);
    } catch (err) {
      console.error("Failed to refresh analysis jobs:", err);
      setError("Unable to load analysis jobs. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshJobs();
  }, [refreshJobs]);

  const hasActiveJobs = jobs.some(
    (job) => job.status === "PENDING" || job.status === "RUNNING",
  );

  useEffect(() => {
    if (!hasActiveJobs) return;

    const interval = setInterval(() => {
      void refreshJobs();
    }, 4000);

    return () => clearInterval(interval);
  }, [hasActiveJobs, refreshJobs]);

  return (
    <AnalysisJobsContext.Provider
      value={{ jobs, isLoading, error, refreshJobs }}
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
