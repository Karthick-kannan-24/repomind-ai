"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Clock,
  FileSearch,
  GitBranch,
  RefreshCw,
  ShieldAlert,
  Search,
  Filter,
} from "lucide-react";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { ApiError, getAnalysisHistory } from "@/lib/api";
import type { AnalysisHistoryItem } from "@/types/analysis-api";

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Unknown date";
  }

  return value.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    completed: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    partial: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    failed: "border-red-500/20 bg-red-500/10 text-red-400",
  };

  const labels = {
    completed: "Completed",
    partial: "Partial",
    failed: "Failed",
  };

  const badgeStyle =
    styles[status as keyof typeof styles] ??
    "border-[#403354] bg-[#241C30] text-[#A49BAF]";

  const label = labels[status as keyof typeof labels] ?? status;

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${badgeStyle}`}
    >
      {label}
    </span>
  );
}

export default function AnalysesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [analyses, setAnalyses] = useState<AnalysisHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalyses = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getAnalysisHistory();
      setAnalyses(response.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to load analysis history.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAnalyses();
  }, [fetchAnalyses]);

  const filteredAnalyses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return analyses.filter((analysis) => {
      const matchesSearch =
        String(analysis.repositoryName ?? "")
          .toLowerCase()
          .includes(query) ||
        String(analysis.repositoryUrl ?? "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" || analysis.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [analyses, searchQuery, statusFilter]);

  return (
    <div className="min-h-screen bg-[#0B0910] text-[#F4F1F8]">
      <AppSidebar />

      <div className="lg:pl-[250px]">
        <Topbar />

        <main className="mx-auto max-w-[1600px] space-y-8 px-5 pb-28 pt-8 sm:px-8">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl border border-[#403354] bg-gradient-to-br from-[#1C152B] via-[#17121F] to-[#15121B] p-6 sm:p-8"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#7955D9]/10 blur-[90px]" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <FileSearch size={14} className="text-[#B9A2FF]" />
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#B9A2FF]">
                    Repository Intelligence
                  </span>
                </div>

                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Analysis history.
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-[#A49BAF]">
                  Review your previous repository analyses, health scores,
                  identified issues, and engineering insights.
                </p>
              </div>

              <Link
                href="/dashboard/repositories"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#7955D9] px-4 py-3 text-sm font-medium transition hover:bg-[#8869E8]"
              >
                <GitBranch size={16} />
                Analyze repository
              </Link>
            </div>
          </motion.section>

          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-medium text-[#EAE3F5]">
                  Previous analyses
                </h2>
                <p className="mt-1 text-xs text-[#80778F]">
                  Your latest repository analysis reports
                </p>
              </div>

              <button
                onClick={() => void fetchAnalyses()}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-[#403354] px-3 py-2 text-xs text-[#C5B8D8] transition hover:bg-[#211A2B] disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={isLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {isLoading ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-[#2B2535] bg-[#15121B]">
                <RefreshCw size={24} className="animate-spin text-[#A78BFA]" />
                <p className="mt-4 text-sm text-[#A49BAF]">
                  Loading your analysis history...
                </p>
              </div>
            ) : error ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-[#15121B] px-6 text-center">
                <AlertCircle size={28} className="text-red-400" />
                <h3 className="mt-4 text-sm font-medium text-[#F4F1F8]">
                  Unable to load analyses
                </h3>
                <p className="mt-2 max-w-md text-xs leading-5 text-[#A49BAF]">
                  {error}
                </p>
                <button
                  onClick={() => void fetchAnalyses()}
                  className="mt-5 rounded-lg bg-[#7955D9] px-4 py-2 text-xs font-medium hover:bg-[#8869E8]"
                >
                  Try again
                </button>
              </div>
            ) : analyses.length === 0 ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-[#2B2535] bg-[#15121B] px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#403354] bg-[#211A2B]">
                  <FileSearch size={25} className="text-[#B9A2FF]" />
                </div>

                <h3 className="mt-5 text-base font-medium">No analyses yet</h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-[#A49BAF]">
                  Your repository analysis reports will appear here once you
                  analyze your first GitHub repository.
                </p>

                <Link
                  href="/dashboard/repositories"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7955D9] px-4 py-3 text-sm font-medium hover:bg-[#8869E8]"
                >
                  Analyze your first repository
                  <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <>
                {/* Search and filters */}
                <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
                  <div className="relative">
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#80778F]"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search repositories..."
                      aria-label="Search repositories"
                      className="h-11 w-full rounded-xl border border-[#403354] bg-[#15121B] pl-10 pr-4 text-sm text-[#F4F1F8] outline-none transition placeholder:text-[#716980] focus:border-[#7955D9]"
                    />
                  </div>

                  <div className="relative">
                    <Filter
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#80778F]"
                    />
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                      aria-label="Filter analyses by status"
                      className="h-11 w-full appearance-none rounded-xl border border-[#403354] bg-[#15121B] pl-9 pr-4 text-sm text-[#F4F1F8] outline-none transition focus:border-[#7955D9]"
                    >
                      <option value="all">All statuses</option>
                      <option value="completed">Completed</option>
                      <option value="partial">Partial</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#2B2535] bg-[#15121B]">
                  <div className="border-b border-[#2B2535] px-5 py-4">
                    <p className="text-xs text-[#A49BAF]">
                      Showing {filteredAnalyses.length} of {analyses.length}{" "}
                      analyses
                    </p>
                  </div>

                  {filteredAnalyses.length === 0 ? (
                    <div className="flex min-h-[220px] flex-col items-center justify-center px-6 text-center">
                      <Search size={24} className="text-[#80778F]" />
                      <h3 className="mt-4 text-sm font-medium text-[#F4F1F8]">
                        No matching analyses
                      </h3>
                      <p className="mt-2 text-xs text-[#A49BAF]">
                        Try another repository name or change the status filter.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setStatusFilter("all");
                        }}
                        className="mt-4 text-xs font-medium text-[#B9A2FF] hover:text-white"
                      >
                        Clear filters
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#2B2535]">
                      {filteredAnalyses.map((analysis, index) => (
                        <motion.div
                          key={analysis.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.04 }}
                          className="flex flex-col gap-4 px-5 py-5 transition hover:bg-[#1B1722] sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 items-start gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#403354] bg-[#211A2B]">
                              <GitBranch size={19} className="text-[#B9A2FF]" />
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-medium text-[#F4F1F8]">
                                {analysis.repositoryName}
                              </h3>

                              <a
                                href={analysis.repositoryUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 block truncate text-xs text-[#80778F] transition hover:text-[#B9A2FF]"
                              >
                                {analysis.repositoryUrl}
                              </a>

                              <div className="mt-3 flex flex-wrap items-center gap-3">
                                <StatusBadge status={analysis.status} />
                                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#80778F]">
                                  <Clock size={12} />
                                  {formatDate(analysis.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-5 sm:justify-end">
                            <div className="flex items-center gap-5">
                              <div className="text-center">
                                <div className="flex items-center justify-center gap-1.5 text-sm font-semibold">
                                  <Activity
                                    size={14}
                                    className="text-[#A78BFA]"
                                  />
                                  {analysis.healthScore ?? "—"}
                                </div>
                                <p className="mt-1 text-[10px] text-[#80778F]">
                                  Health score
                                </p>
                              </div>

                              <div className="text-center">
                                <div className="flex items-center justify-center gap-1.5 text-sm font-semibold">
                                  <ShieldAlert
                                    size={14}
                                    className="text-amber-400"
                                  />
                                  {analysis.totalFindings}
                                </div>
                                <p className="mt-1 text-[10px] text-[#80778F]">
                                  Findings
                                </p>
                              </div>
                            </div>

                            <Link
                              href={`/dashboard/analyses/${analysis.id}`}
                              aria-label={`View analysis for ${analysis.repositoryName}`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#403354] text-[#B9A2FF] transition hover:bg-[#7955D9] hover:text-white"
                            >
                              <ArrowRight size={16} />
                            </Link>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
