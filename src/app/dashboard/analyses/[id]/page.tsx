"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Activity,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
  Target,
  RefreshCw,
} from "lucide-react";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { SeverityBadge } from "@/components/analysis/severity-badge";
import { FindingsList } from "@/components/analysis/findings-list";
import { AgentActivity } from "@/components/analysis/agent-activity";
import { ScanProgress } from "@/components/analysis/scan-progress";

import { ApiError, getAnalysisById } from "@/lib/api";
import type { AnalysisDetailResponse } from "@/types/analysis-api";
import type { FindingSeverity } from "@/types/finding";

const severityLevels: FindingSeverity[] = [
  "critical",
  "high",
  "medium",
  "low",
  "info",
];

const severityColors: Record<FindingSeverity, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-amber-500",
  low: "bg-blue-500",
  info: "bg-slate-500",
};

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

export default function AnalysisDetailPage() {
  const params = useParams<{ id: string }>();
  const analysisId = params.id;

  const [report, setReport] = useState<AnalysisDetailResponse["data"] | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    if (!analysisId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await getAnalysisById(analysisId);
      setReport(response.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to load analysis report.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [analysisId]);

  useEffect(() => {
    void fetchReport();
  }, [fetchReport]);

  const analysis = report?.analysis;
  const metrics = analysis?.metrics;
  const executiveSummary = analysis?.executiveSummary;

  return (
    <div className="min-h-screen bg-[#0B0910] text-[#F4F1F8]">
      <AppSidebar />

      <div className="lg:pl-[250px]">
        <Topbar />

        <main className="mx-auto max-w-[1600px] space-y-7 px-5 pb-28 pt-8 sm:px-8">
          <Link
            href="/dashboard/analyses"
            className="inline-flex items-center gap-2 text-xs text-[#A49BAF] transition hover:text-[#B9A2FF]"
          >
            <ArrowLeft size={14} />
            Back to analysis history
          </Link>

          {isLoading ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[#2B2535] bg-[#15121B]">
              <RefreshCw size={25} className="animate-spin text-[#A78BFA]" />
              <p className="mt-4 text-sm text-[#A49BAF]">
                Loading analysis report...
              </p>
            </div>
          ) : error || !report || !analysis ? (
            <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-[#15121B] px-6 text-center">
              <AlertCircle size={30} className="text-red-400" />
              <h2 className="mt-4 text-base font-medium">
                Unable to load report
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#A49BAF]">
                {error ?? "The requested analysis report could not be found."}
              </p>
              <button
                onClick={() => void fetchReport()}
                className="mt-5 rounded-lg bg-[#7955D9] px-4 py-2 text-xs font-medium hover:bg-[#8869E8]"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              {/* Report header */}
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl border border-[#403354] bg-gradient-to-br from-[#1C152B] via-[#17121F] to-[#15121B] p-6 sm:p-8"
              >
                <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#7955D9]/10 blur-[90px]" />

                <div className="relative">
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles size={14} className="text-[#B9A2FF]" />
                    <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#B9A2FF]">
                      Repository Analysis Report
                    </span>
                  </div>

                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">
                        {report.repository.fullName}
                      </h1>

                      <p className="mt-2 text-sm text-[#A49BAF]">
                        {report.repository.description ||
                          "Repository analysis and engineering insights"}
                      </p>

                      <a
                        href={report.repository.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block text-xs text-[#B9A2FF] hover:underline"
                      >
                        View GitHub repository
                      </a>
                    </div>

                    <span className="w-fit rounded-full border border-[#403354] bg-[#241C30] px-3 py-1.5 text-xs font-medium capitalize text-[#C5B8D8]">
                      {analysis.status}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#403354] pt-5 text-xs text-[#A49BAF]">
                    <span className="flex items-center gap-2">
                      <Clock size={13} />
                      {formatDate(report.createdAt)}
                    </span>

                    <span className="flex items-center gap-2">
                      <Activity size={13} />
                      {(analysis.totalDurationMs / 1000).toFixed(1)}s duration
                    </span>

                    <span className="flex items-center gap-2">
                      <CheckCircle2 size={13} />
                      {analysis.completedAgents} agents completed
                    </span>
                  </div>
                </div>
              </motion.section>

              {/* Metrics */}
              <section>
                <h2 className="mb-4 text-sm font-medium text-[#EAE3F5]">
                  Engineering health overview
                </h2>

                {metrics ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      {
                        label: "Health score",
                        value: `${metrics.healthScore}/100`,
                        icon: Activity,
                      },
                      {
                        label: "Risk score",
                        value: `${metrics.riskScore}/100`,
                        icon: ShieldAlert,
                      },
                      {
                        label: "Total findings",
                        value: metrics.totalFindings,
                        icon: Target,
                      },
                      {
                        label: "Average confidence",
                        value: Number.isFinite(metrics.averageConfidence)
                          ? `${Math.round(
                              Math.min(
                                1,
                                Math.max(0, metrics.averageConfidence),
                              ) * 100,
                            )}%`
                          : "N/A",
                        icon: CheckCircle2,
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-5"
                      >
                        <item.icon size={19} className="text-[#A78BFA]" />
                        <p className="mt-4 text-2xl font-semibold">
                          {item.value}
                        </p>
                        <p className="mt-1 text-xs text-[#80778F]">
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-[#2B2535] bg-[#15121B] p-5 text-sm text-[#A49BAF]">
                    Analysis metrics are unavailable for this report.
                  </p>
                )}
              </section>

              {/* Risk contribution breakdown */}
              {metrics?.riskBreakdown && (
                <section className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h2 className="text-sm font-medium text-[#EAE3F5]">
                        Risk score breakdown
                      </h2>
                      <p className="mt-1 text-xs text-[#80778F]">
                        How finding severity and AI confidence contribute to
                        repository risk.
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#403354] bg-[#211A2B] px-3 py-2">
                      <p className="text-[10px] text-[#80778F]">Raw risk</p>
                      <p className="mt-1 text-lg font-semibold tabular-nums">
                        {metrics.riskBreakdown.rawRisk.toFixed(2)}
                        <span className="text-xs font-normal text-[#80778F]">
                          {" "}
                          / 100
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {severityLevels.map((severity) => {
                      const contribution =
                        metrics.riskBreakdown!.severityContributions[severity];

                      const percentage = Math.min(
                        100,
                        (contribution /
                          Math.max(metrics.riskBreakdown!.rawRisk, 1)) *
                          100,
                      );

                      return (
                        <div key={severity}>
                          <div className="mb-2 flex items-center justify-between">
                            <SeverityBadge severity={severity} />
                            <span className="text-xs font-medium tabular-nums text-[#C5B8D8]">
                              {contribution.toFixed(2)} points
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-[#2B2535]">
                            <div
                              className={`h-full rounded-full ${severityColors[severity]}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 rounded-xl border border-[#403354] bg-[#211A2B] p-4">
                    <p className="text-xs leading-6 text-[#B9B0C5]">
                      Each finding contributes its severity weight multiplied by
                      its confidence. Unverified findings are included in the
                      risk calculation so that missing evidence does not make
                      the repository appear safer.
                    </p>

                    {metrics.riskBreakdown.wasCapped && (
                      <p className="mt-3 text-xs font-medium text-amber-400">
                        Risk score reached the 100-point maximum. Raw risk is
                        shown above.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Finding verification summary */}
              {metrics && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    {
                      label: "Verified",
                      value: metrics.verificationDistribution?.verified ?? 0,
                      color: "text-emerald-400",
                    },
                    {
                      label: "Unverified",
                      value: metrics.verificationDistribution?.unverified ?? 0,
                      color: "text-rose-400",
                    },
                    {
                      label: "Needs review",
                      value: metrics.verificationDistribution?.needsReview ?? 0,
                      color: "text-amber-400",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[#2B2535] bg-[#15121B] p-4"
                    >
                      <p className="text-xs text-[#80778F]">{item.label}</p>
                      <p
                        className={`mt-2 text-2xl font-semibold ${item.color}`}
                      >
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Executive summary */}
              {executiveSummary && (
                <section className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-6">
                  <div className="mb-5 flex items-center gap-2">
                    <Sparkles size={17} className="text-[#B9A2FF]" />
                    <h2 className="text-sm font-medium">Executive summary</h2>
                  </div>

                  <p className="text-sm leading-7 text-[#C5B8D8]">
                    {executiveSummary.assessment}
                  </p>

                  <div className="mt-5 rounded-xl border border-[#403354] bg-[#211A2B] p-4">
                    <h3 className="mb-2 text-xs font-semibold text-[#B9A2FF]">
                      Risk overview
                    </h3>
                    <p className="text-sm leading-6 text-[#B9B0C5]">
                      {executiveSummary.riskOverview}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <h3 className="mb-3 text-xs font-semibold text-amber-400">
                        Top priorities
                      </h3>
                      <ul className="space-y-2">
                        {executiveSummary.topPriorities.length > 0 ? (
  <ul className="space-y-2">
    {executiveSummary.topPriorities.map((item, index) => (
      <li key={index} className="text-xs leading-5 text-[#A49BAF]">
        • {item}
      </li>
    ))}
  </ul>
) : (
  <p className="text-xs text-[#80778F]">No priorities identified.</p>
)}
                      </ul>
                    </div>

                    <div>
                      <h3 className="mb-3 text-xs font-semibold text-emerald-400">
                        No positive observations reported.
                      </h3>
                      <ul className="space-y-2">
                        {executiveSummary.positiveObservations.map(
                          (item, index) => (
                            <li
                              key={index}
                              className="text-xs leading-5 text-[#A49BAF]"
                            >
                              • {item}
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  </div>
                </section>
              )}

              {/* Severity distribution */}
              {metrics && (
                <section className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-6">
                  <h2 className="mb-5 text-sm font-medium">
                    Findings by severity
                  </h2>

                  <div className="space-y-4">
                    {severityLevels.map((severity) => {
                      const count = metrics.severityDistribution[severity];

                      const percentage =
                        metrics.totalFindings > 0
                          ? (count / metrics.totalFindings) * 100
                          : 0;

                      return (
                        <div key={severity}>
                          <div className="mb-2 flex items-center justify-between">
                            <SeverityBadge severity={severity} />
                            <span className="text-xs text-[#A49BAF]">
                              {count}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-[#2B2535]">
                            <div
                              className={`h-full rounded-full ${severityColors[severity]}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Findings */}
              <section>
                <div className="mb-4">
                  <h2 className="text-sm font-medium">Engineering findings</h2>
                  <p className="mt-1 text-xs text-[#80778F]">
                    Review identified issues, supporting evidence, and
                    recommended fixes.
                  </p>
                </div>

                <FindingsList findings={analysis.findings} />
              </section>

              {/* Recommendations */}
              {(analysis.recommendations ?? []).length > 0 && (
                <section className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-6">
                  <h2 className="mb-4 text-sm font-medium">
                    Engineering recommendations
                  </h2>

                  <ul className="space-y-3">
                    {(analysis.recommendations ?? []).map((item, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-sm leading-6 text-[#B9B0C5]"
                      >
                        <CheckCircle2
                          size={16}
                          className="mt-1 shrink-0 text-[#A78BFA]"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Agent execution */}
              <section>
                <h2 className="mb-4 text-sm font-medium">AI agent execution</h2>
                <AgentActivity agents={analysis.agents} />
              </section>

              {/* Repository scan */}
              <section>
                <h2 className="mb-4 text-sm font-medium">
                  Repository scan details
                </h2>
                <ScanProgress scan={report.scan} />
              </section>
            </>
          )}
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
