"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  AlertTriangle,
  Info,
  RefreshCw,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { FindingsList } from "@/components/analysis/findings-list";
import { ApiError, getAnalysisHistory, getAnalysisById } from "@/lib/api";

import type {
  AnalysisFinding,
  AnalysisHistoryItem,
} from "@/types/analysis-api";
import type { FindingSeverity } from "@/types/finding";

interface SecurityReport {
  id: string;
  repositoryName: string;
  createdAt: string;
  findings: AnalysisFinding[];
  repositoryUrl: string;
}

type SeverityFilter = "all" | FindingSeverity;

const severityFilters: SeverityFilter[] = [
  "all",
  "critical",
  "high",
  "medium",
  "low",
  "info",
];

const severityConfig = {
  critical: {
    label: "Critical",
    icon: ShieldAlert,
    color: "text-red-400",
    background: "bg-red-500/10",
    border: "border-red-500/20",
  },
  high: {
    label: "High",
    icon: AlertTriangle,
    color: "text-orange-400",
    background: "bg-orange-500/10",
    border: "border-orange-500/20",
  },
  medium: {
    label: "Medium",
    icon: AlertCircle,
    color: "text-amber-400",
    background: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  low: {
    label: "Low",
    icon: Info,
    color: "text-blue-400",
    background: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  info: {
    label: "Info",
    icon: Info,
    color: "text-[#A78BFA]",
    background: "bg-[#7955D9]/10",
    border: "border-[#7955D9]/20",
  },
};

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MetricCard({
  label,
  value,
  severity,
}: {
  label: string;
  value: number;
  severity: FindingSeverity;
}) {
  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <div className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#A49BAF]">{label}</p>
        <div className={`rounded-lg p-2 ${config.background}`}>
          <Icon size={16} className={config.color} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-semibold text-[#F4F1F8]">{value}</p>

      <p className={`mt-1 text-[11px] ${config.color}`}>
        {config.label} findings
      </p>
    </div>
  );
}

export default function SecurityPage() {
  const [reports, setReports] = useState<SecurityReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<SeverityFilter>("all");
  const [failedReportCount, setFailedReportCount] = useState(0);

  const fetchSecurityReports = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setFailedReportCount(0);

    try {
      const historyResponse = await getAnalysisHistory();

      const eligibleAnalyses = historyResponse.data.filter(
        (item: AnalysisHistoryItem) => item.status !== "failed",
      );

      const results = await Promise.allSettled(
        eligibleAnalyses.map(async (item) => {
          const response = await getAnalysisById(item.id);

          const securityFindings = response.data.analysis.findings.filter(
            (finding) => finding.detectedBy.includes("Security Agent"),
          );

          return {
            id: item.id,
            repositoryName: item.repositoryName,
            createdAt: item.createdAt,
            findings: securityFindings,
            repositoryUrl: item.repositoryUrl,
          };
        }),
      );

      const successfulReports = results
        .filter(
          (result): result is PromiseFulfilledResult<SecurityReport> =>
            result.status === "fulfilled",
        )
        .map((result) => result.value);

      if (eligibleAnalyses.length > 0 && successfulReports.length === 0) {
        throw new Error("Unable to retrieve your saved security reports.");
      }

      setReports(successfulReports);
      setFailedReportCount(
        results.filter((result) => result.status === "rejected").length,
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to load security reports.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSecurityReports();
  }, [fetchSecurityReports]);

  const allFindings = useMemo(
    () => reports.flatMap((report) => report.findings),
    [reports],
  );

  const severityCounts = useMemo(() => {
    return {
      critical: allFindings.filter((f) => f.severity === "critical").length,
      high: allFindings.filter((f) => f.severity === "high").length,
      medium: allFindings.filter((f) => f.severity === "medium").length,
      low: allFindings.filter((f) => f.severity === "low").length,
      info: allFindings.filter((f) => f.severity === "info").length,
    };
  }, [allFindings]);

  const filteredReports = useMemo(() => {
    return reports
      .map((report) => ({
        ...report,
        findings:
          filter === "all"
            ? report.findings
            : report.findings.filter((finding) => finding.severity === filter),
      }))
      .filter((report) => report.findings.length > 0);
  }, [reports, filter]);

  const repositoryCount = new Set(
    reports
      .filter((report) => report.findings.length > 0)
      .map((report) => report.repositoryUrl),
  ).size;

  return (
    <div className="min-h-screen bg-[#0B0910] text-[#F4F1F8]">
      <AppSidebar />

      <div className="lg:pl-[250px]">
        <Topbar title="Security Overview" breadcrumb="Workspace / Security" />

        <main className="mx-auto max-w-[1600px] space-y-8 px-5 pb-28 pt-8 sm:px-8">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl border border-[#403354] bg-gradient-to-br from-[#21162B] via-[#17121F] to-[#15121B] p-6 sm:p-8"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-red-500/10 blur-[90px]" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <ShieldCheck size={15} className="text-[#B9A2FF]" />
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#B9A2FF]">
                    Security Intelligence
                  </span>
                </div>

                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Security findings.
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-[#A49BAF]">
                  Review vulnerabilities identified by the Security Agent across
                  your latest 20 saved repository analyses.
                </p>
              </div>

              <Link
                href="/dashboard/analyses"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#403354] bg-[#211A2B] px-4 py-3 text-sm font-medium text-[#D4C6EB] transition hover:bg-[#2B2139]"
              >
                View analysis history
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.section>

          {isLoading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-[#2B2535] bg-[#15121B]">
              <RefreshCw size={24} className="animate-spin text-[#A78BFA]" />
              <p className="mt-4 text-sm text-[#A49BAF]">
                Loading security findings...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-[#15121B] px-6 text-center">
              <AlertCircle size={28} className="text-red-400" />
              <h3 className="mt-4 text-sm font-medium">
                Unable to load security reports
              </h3>
              <p className="mt-2 max-w-md text-xs leading-5 text-[#A49BAF]">
                {error}
              </p>
              <button
                onClick={() => void fetchSecurityReports()}
                className="mt-5 rounded-lg bg-[#7955D9] px-4 py-2 text-xs font-medium hover:bg-[#8869E8]"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  label="Critical issues"
                  value={severityCounts.critical}
                  severity="critical"
                />
                <MetricCard
                  label="High-risk issues"
                  value={severityCounts.high}
                  severity="high"
                />
                <MetricCard
                  label="Medium-risk issues"
                  value={severityCounts.medium}
                  severity="medium"
                />
                <MetricCard
                  label="Low-risk issues"
                  value={severityCounts.low}
                  severity="low"
                />
              </section>

              <section className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-medium text-[#EAE3F5]">
                      Security summary
                    </h2>

                    {failedReportCount > 0 && (
                      <p className="mt-2 text-xs text-amber-400">
                        Unable to load {failedReportCount} saved{" "}
                        {failedReportCount === 1 ? "analysis" : "analyses"}.
                        Some security findings may be missing.
                      </p>
                    )}

                    <p className="mt-1 text-xs text-[#80778F]">
                      Findings from {repositoryCount} unique repositories across{" "}
                      {reports.length} successfully loaded analyses (maximum
                      20).
                    </p>
                  </div>

                  <button
                    onClick={() => void fetchSecurityReports()}
                    disabled={isLoading}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#403354] px-3 py-2 text-xs text-[#C5B8D8] transition hover:bg-[#211A2B] disabled:opacity-50"
                  >
                    <RefreshCw size={13} />
                    Refresh
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {severityFilters.map((severity) => {
                    const active = filter === severity;
                    const label =
                      severity === "all"
                        ? `All (${allFindings.length})`
                        : `${severityConfig[severity].label} (${
                            severityCounts[severity]
                          })`;

                    return (
                      <button
                        key={severity}
                        onClick={() => setFilter(severity)}
                        className={`rounded-lg border px-3 py-2 text-xs capitalize transition ${
                          active
                            ? "border-[#7955D9]/40 bg-[#7955D9]/15 text-[#D4C6EB]"
                            : "border-[#2B2535] text-[#91899F] hover:bg-[#211A2B]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-6">
                <div>
                  <h2 className="text-sm font-medium text-[#EAE3F5]">
                    Detected security findings
                  </h2>
                  <p className="mt-1 text-xs text-[#80778F]">
                    Expand a finding to review evidence and remediation steps.
                  </p>
                </div>

                {filteredReports.length === 0 ? (
                  <div className="rounded-2xl border border-[#2B2535] bg-[#15121B] px-6 py-12 text-center">
                    <ShieldCheck
                      size={32}
                      className="mx-auto text-emerald-400"
                    />
                    <h3 className="mt-4 text-sm font-medium text-[#F4F1F8]">
                      {allFindings.length === 0
                        ? "No security findings yet"
                        : "No findings match this filter"}
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#A49BAF]">
                      {allFindings.length === 0
                        ? "Security findings will appear here after you analyze a repository."
                        : "Try selecting another severity level to see more findings."}
                    </p>

                    {allFindings.length === 0 && (
                      <Link
                        href="/dashboard/repositories"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7955D9] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#8869E8]"
                      >
                        Analyze a repository
                        <ArrowRight size={14} />
                      </Link>
                    )}
                  </div>
                ) : (
                  filteredReports.map((report) => (
                    <div key={report.id} className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-medium text-[#EAE3F5]">
                            {report.repositoryName}
                          </h3>
                          <p className="mt-1 text-[11px] text-[#80778F]">
                            {formatDate(report.createdAt)} ·{" "}
                            {report.findings.length} security findings
                          </p>
                        </div>

                        <Link
                          href={`/dashboard/analyses/${report.id}`}
                          className="inline-flex items-center gap-1.5 text-xs text-[#B9A2FF] transition hover:text-white"
                        >
                          Full report
                          <ExternalLink size={13} />
                        </Link>
                      </div>

                      <FindingsList findings={report.findings} />
                    </div>
                  ))
                )}
              </section>
            </>
          )}
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
