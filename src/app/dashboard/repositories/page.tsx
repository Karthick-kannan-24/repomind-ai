"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { motion } from "motion/react";
import {
  GitBranch,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Code2,
  Bot,
  AlertCircle,
  CheckCircle2,
  Loader2,
  History,
  Eye,
  Clock3,
} from "lucide-react";
import Link from "next/link";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { useAnalysisJobs } from "@/components/analysis/analysis-jobs-provider";
import { analyzeRepository as analyzeRepositoryApi, ApiError } from "@/lib/api";

export default function RepositoriesPage() {
  const {
    jobs,
    isLoading: isJobsLoading,
    error: jobsError,
    refreshJobs,
  } = useAnalysisJobs();

  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const latestJob = jobs[0] ?? null;

  const hasActiveJob = jobs.some(
    (job) => job.status === "PENDING" || job.status === "RUNNING",
  );

  async function handleAnalyzeRepository(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setAnalysisError(null);
    setIsSubmitting(true);

    try {
      const response = await analyzeRepositoryApi(repositoryUrl.trim());

      setRepositoryUrl(response.data.repositoryUrl);

      await refreshJobs();
    } catch (error) {
      setAnalysisError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0910] text-[#F4F1F8]">
      <AppSidebar />

      <div className="lg:pl-[250px]">
        <Topbar />

        <main className="mx-auto max-w-[1200px] space-y-8 px-5 pb-28 pt-8 sm:px-8">
          {/* Page heading */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Sparkles size={14} className="text-[#B9A2FF]" />
                <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#B9A2FF]">
                  Repository Intelligence
                </span>
              </div>

              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Analyze a new repository
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#A49BAF]">
                Connect a GitHub repository and let your AI engineering team
                inspect its architecture, security, and code quality.
              </p>
            </div>

            <Link
              href="/dashboard/analyses"
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#342D40] bg-[#15121B] px-4 py-3 text-xs font-medium text-[#C5B8D8] transition hover:border-[#7955D9] hover:text-white"
            >
              <History size={15} />
              Analysis history
            </Link>
          </motion.section>

          {/* Analysis form */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="relative overflow-hidden rounded-2xl border border-[#403354] bg-gradient-to-br from-[#1C152B] via-[#17121F] to-[#15121B] p-6 sm:p-9"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#7955D9]/10 blur-[90px]" />

            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7955D9]/20 bg-[#7955D9]/10">
                <GitBranch size={21} className="text-[#B9A2FF]" />
              </div>

              <h2 className="mt-5 text-lg font-semibold">
                Start repository analysis
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-6 text-[#A49BAF]">
                Paste your public GitHub repository URL below. RepoMind AI will
                scan the repository and generate an engineering assessment.
              </p>

              <form
                onSubmit={handleAnalyzeRepository}
                className="mt-7 flex max-w-3xl flex-col gap-3 sm:flex-row"
              >
                <input
                  type="url"
                  value={repositoryUrl}
                  onChange={(event) => setRepositoryUrl(event.target.value)}
                  placeholder="https://github.com/owner/repository"
                  required
                  disabled={isSubmitting}
                  className="min-w-0 flex-1 rounded-xl border border-[#403354] bg-[#100D17] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#716980] focus:border-[#A78BFA] disabled:opacity-60"
                />

                <button
                  type="submit"
                  disabled={isSubmitting || !repositoryUrl.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7955D9] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#8869E8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Queuing...
                    </>
                  ) : (
                    <>
                      Analyze repository
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {analysisError && (
                <div
                  className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4"
                  role="alert"
                >
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-red-400"
                  />
                  <p className="text-sm text-red-300">{analysisError}</p>
                </div>
              )}

              {hasActiveJob && (
                <p className="mt-4 flex items-center gap-2 text-xs text-[#A49BAF]">
                  <Clock3 size={14} className="text-[#B9A2FF]" />
                  You can navigate to other pages. Your analysis will continue
                  running in the background.
                </p>
              )}
            </div>
          </motion.section>

          {/* AI engineering team */}
          <section>
            <h2 className="mb-4 text-sm font-medium">
              Your AI engineering team
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  icon: ShieldCheck,
                  title: "Security Agent",
                  description:
                    "Identifies security vulnerabilities and potential risks.",
                },
                {
                  icon: Code2,
                  title: "Architecture Agent",
                  description:
                    "Reviews project structure and architectural decisions.",
                },
                {
                  icon: Bot,
                  title: "Code Quality Agent",
                  description:
                    "Evaluates code quality, maintainability, and best practices.",
                },
                {
                  icon: Eye,
                  title: "UI/UX Agent",
                  description:
                    "Evaluates accessibility, responsive design, usability, and interface consistency.",
                },
              ].map((agent) => (
                <div
                  key={agent.title}
                  className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-5"
                >
                  <agent.icon size={20} className="text-[#B9A2FF]" />
                  <h3 className="mt-4 text-sm font-medium">{agent.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#91899F]">
                    {agent.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Latest analysis job */}
          <section>
            <h2 className="mb-4 text-sm font-medium">Latest analysis</h2>

            {isJobsLoading ? (
              <div className="flex items-center gap-3 rounded-2xl border border-[#2B2535] bg-[#15121B] p-6 text-sm text-[#A49BAF]">
                <Loader2 size={17} className="animate-spin text-[#B9A2FF]" />
                Loading your latest analysis...
              </div>
            ) : jobsError ? (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-sm text-red-300">{jobsError}</p>

                <button
                  type="button"
                  onClick={() => void refreshJobs()}
                  className="w-fit rounded-lg border border-red-500/30 px-4 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/10"
                >
                  Retry
                </button>
              </div>
            ) : !latestJob ? (
              <div className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-8 text-center">
                <GitBranch size={24} className="mx-auto text-[#80778F]" />
                <h3 className="mt-4 text-sm font-medium text-[#F4F1F8]">
                  No analyses yet
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#91899F]">
                  Submit a GitHub repository above to get your first engineering
                  assessment.
                </p>
              </div>
            ) : (
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-[#403354] bg-[#15121B] p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      {latestJob.status === "COMPLETED" ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                      ) : latestJob.status === "FAILED" ? (
                        <AlertCircle size={18} className="text-red-400" />
                      ) : (
                        <Loader2
                          size={18}
                          className="animate-spin text-[#B9A2FF]"
                        />
                      )}

                      <h2 className="text-base font-semibold">
                        {latestJob.status === "PENDING"
                          ? "Analysis queued"
                          : latestJob.status === "RUNNING"
                            ? "Analysis in progress"
                            : latestJob.status === "COMPLETED"
                              ? "Analysis completed"
                              : "Analysis failed"}
                      </h2>
                    </div>

                    <p className="mt-2 break-all text-sm text-[#A49BAF]">
                      {latestJob.repositoryName || latestJob.repositoryUrl}
                    </p>
                  </div>

                  {latestJob.analysisId && (
                    <Link
                      href={`/dashboard/analyses/${latestJob.analysisId}`}
                      className="inline-flex shrink-0 items-center gap-2 text-xs text-[#B9A2FF] hover:text-white"
                    >
                      View full report
                      <ArrowRight size={14} />
                    </Link>
                  )}
                </div>

                {(latestJob.status === "PENDING" ||
                  latestJob.status === "RUNNING") && (
                  <div className="mt-6">
                    <div className="mb-3 flex items-center justify-between gap-4">
                      <p className="text-sm text-[#C5B8D8]">
                        {latestJob.currentStep || "Waiting for worker..."}
                      </p>
                      <span className="shrink-0 text-sm font-medium tabular-nums text-[#B9A2FF]">
                        {latestJob.progress}%
                      </span>
                    </div>

                    <div
                      className="h-2 overflow-hidden rounded-full bg-[#2B2535]"
                      role="progressbar"
                      aria-valuenow={latestJob.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Repository analysis progress"
                    >
                      <div
                        className="h-full rounded-full bg-[#7955D9] transition-all duration-500"
                        style={{ width: `${latestJob.progress}%` }}
                      />
                    </div>

                    <p className="mt-3 text-xs text-[#91899F]">
                      Progress is automatically refreshed while the analysis is
                      active.
                    </p>
                  </div>
                )}

                {latestJob.status === "COMPLETED" && (
                  <div className="mt-5 rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
                    <p className="text-sm text-emerald-300">
                      Your repository assessment is ready.
                    </p>
                    {latestJob.analysisId && (
                      <Link
                        href={`/dashboard/analyses/${latestJob.analysisId}`}
                        className="mt-3 inline-flex items-center gap-2 text-xs text-[#B9A2FF] hover:text-white"
                      >
                        Open analysis report
                        <ArrowRight size={14} />
                      </Link>
                    )}
                  </div>
                )}

                {latestJob.status === "FAILED" && (
                  <div
                    className="mt-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4"
                    role="alert"
                  >
                    <p className="text-sm text-red-300">
                      {latestJob.errorMessage ||
                        "Repository analysis failed. Please try again."}
                    </p>
                  </div>
                )}
              </motion.section>
            )}
          </section>
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
