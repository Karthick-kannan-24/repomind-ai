"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  GitBranch,
  ShieldAlert,
  Activity,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Network,
  Code2,
  RefreshCw,
  AlertCircle,
  Eye,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import Link from "next/link";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { MetricCard } from "@/components/dashboard/metric-card";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { getAnalysisHistory } from "@/lib/api";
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

const agents = [
  {
    name: "Security Agent",
    description: "Vulnerability detection",
    icon: ShieldCheck,
  },
  {
    name: "Architecture Agent",
    description: "Structure and design",
    icon: Network,
  },
  {
    name: "Code Quality Agent",
    description: "Maintainability",
    icon: Code2,
  },
  {
    name: "UI/UX Agent",
    description: "Interface and accessibility",
    icon: Eye,
  },
];

export default function DashboardPage() {
  const [analyses, setAnalyses] = useState<AnalysisHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAnalysisHistory();
      setAnalyses(response.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const uniqueRepositories = useMemo(() => {
    const repositories = new Map<string, AnalysisHistoryItem>();

    const sortedAnalyses = [...analyses].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    for (const analysis of sortedAnalyses) {
      const key = analysis.repositoryUrl
        .trim()
        .replace(/\/+$/, "")
        .replace(/\.git$/i, "")
        .toLowerCase();

      if (!repositories.has(key)) {
        repositories.set(key, analysis);
      }
    }

    return Array.from(repositories.values());
  }, [analyses]);

  const completedCount = analyses.filter(
    (analysis) => analysis.status === "completed",
  ).length;

  const totalFindings = analyses.reduce(
    (total, analysis) => total + analysis.totalFindings,
    0,
  );

  const healthScores = analyses
    .map((analysis) => analysis.healthScore)
    .filter((score): score is number => score !== null);

  const averageHealth = healthScores.length
    ? Math.round(
        healthScores.reduce((total, score) => total + score, 0) /
          healthScores.length,
      )
    : null;

  const severityData = useMemo(() => {
    const totals = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
      Info: 0,
    };

    for (const analysis of analyses) {
      if (analysis.status !== "completed") continue;

      for (const [severity, count] of Object.entries(
        analysis.severityDistribution,
      )) {
        const key = severity.charAt(0).toUpperCase() + severity.slice(1);

        if (key in totals) {
          totals[key as keyof typeof totals] += count;
        }
      }
    }

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0);
  }, [analyses]);

  const healthChartData = useMemo(
    () =>
      [...uniqueRepositories]
        .filter(
          (repository) =>
            repository.status === "completed" &&
            repository.healthScore !== null,
        )
        .slice(0, 8)
        .reverse()
        .map((repository) => ({
          name:
            repository.repositoryName.split("/").pop() ??
            repository.repositoryName,
          health: repository.healthScore ?? 0,
        })),
    [uniqueRepositories],
  );

  const severityColors = [
    "#EF646C",
    "#E99A65",
    "#E4C36A",
    "#8BA9D9",
    "#A78BFA",
  ];

  const metrics = [
    {
      title: "Repositories analyzed",
      value: loading || error ? "—" : uniqueRepositories.length,
      description: "Unique repositories in latest 20 reports",
      icon: GitBranch,
    },
    {
      title: "Issues identified",
      value: loading || error ? "—" : totalFindings,
      description: "Findings in latest 20 reports",
      icon: ShieldAlert,
    },
    {
      title: "Average health score",
      value:
        loading || error
          ? "—"
          : averageHealth !== null
            ? `${averageHealth}/100`
            : "—",
      description: "Across scored reports in latest 20",
      icon: Activity,
    },
    {
      title: "Analyses completed",
      value: loading || error ? "—" : completedCount,
      description: "Completed in latest 20 reports",
      icon: Clock,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0910] text-[#F4F1F8]">
      <AppSidebar />

      <div className="lg:pl-[250px]">
        <Topbar />

        <main className="mx-auto max-w-[1600px] space-y-7 px-5 pb-28 pt-7 sm:px-8">
          {/* Compact welcome section */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl border border-[#403354] bg-gradient-to-br from-[#1B1428] via-[#15111D] to-[#120E18] p-5 sm:p-7"
          >
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#7955D9]/10 blur-[85px]" />

            <div className="relative grid items-center gap-7 lg:grid-cols-[1fr_0.8fr]">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#59427D]/60 bg-[#241B32] px-3 py-1.5">
                  <Sparkles size={12} className="text-[#C4A8FF]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#C4A8FF]">
                    Repository Intelligence
                  </span>
                </div>

                <h1 className="text-2xl font-semibold tracking-tight text-[#F7F3FC] sm:text-3xl">
                  Your engineering overview.
                </h1>

                <p className="mt-3 max-w-lg text-sm leading-6 text-[#A49BAF]">
                  Understand your codebase, discover potential risks, and make
                  smarter engineering decisions with RepoMind AI.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-[#C7B8DE]">
                  <span className="rounded-lg border border-[#403354] bg-[#1B1525] px-3 py-2">
                    AI-powered analysis
                  </span>
                  <span className="rounded-lg border border-[#403354] bg-[#1B1525] px-3 py-2">
                    Multi-agent intelligence
                  </span>
                </div>
              </div>

              {/* Compact AI agent overview */}
              <div className="rounded-xl border border-[#45345F] bg-[#171220]/90 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#EAE3F5]">
                      AI intelligence engine
                    </p>
                    <p className="mt-1 text-[10px] text-[#80778F]">
                      Four specialized agents
                    </p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#59427D] bg-[#302340]">
                    <Sparkles size={17} className="text-[#C4A8FF]" />
                  </div>
                </div>

                <div className="space-y-2">
                  {agents.map((agent, index) => {
                    const Icon = agent.icon;

                    return (
                      <motion.div
                        key={agent.name}
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.08 }}
                        className="flex items-center gap-3 rounded-lg border border-[#352A43] bg-[#211A2B] px-3 py-2.5"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7955D9]/15">
                          <Icon size={15} className="text-[#C4A8FF]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#EAE3F5]">
                            {agent.name}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#80778F]">
                            {agent.description}
                          </p>
                        </div>
                        <div className="h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.section>

          {/* Dynamic workspace metrics */}
          <section>
            <div className="mb-4">
              <h2 className="text-sm font-medium text-[#EAE3F5]">
                Workspace activity
              </h2>
              <p className="mt-1 text-xs text-[#80778F]">
                Based on your saved repository analyses
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric, index) => (
                <MetricCard key={metric.title} {...metric} index={index} />
              ))}
            </div>
          </section>

          {/* Analysis charts */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* Severity distribution pie chart */}
            <div className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-5">
              <div className="mb-5">
                <h2 className="text-sm font-medium text-[#F4F1F8]">
                  Finding severity
                </h2>
                <p className="mt-1 text-xs text-[#80778F]">
                  Distribution across your completed analyses
                </p>
              </div>

              {loading ? (
                <div className="h-[260px] animate-pulse rounded-xl bg-[#211B2C]" />
              ) : severityData.length === 0 ? (
                <div className="flex h-[260px] items-center justify-center text-xs text-[#80778F]">
                  No finding data available yet
                </div>
              ) : (
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                  <div className="h-[240px] w-full min-w-0 sm:flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={severityData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={58}
                          outerRadius={88}
                          paddingAngle={3}
                        >
                          {severityData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={severityColors[index]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#211B2C",
                            border: "1px solid #403354",
                            borderRadius: 12,
                            color: "#F4F1F8",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="flex flex-wrap justify-center gap-x-4 gap-y-3 sm:flex-col sm:justify-start">
                    {severityData.map((item, index) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: severityColors[index] }}
                        />
                        <span className="text-xs text-[#A9A0B8]">
                          {item.name}
                        </span>
                        <span className="text-xs font-medium text-[#F4F1F8]">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Repository health bar chart */}
            <div className="rounded-2xl border border-[#2B2535] bg-[#15121B] p-5">
              <div className="mb-5">
                <h2 className="text-sm font-medium text-[#F4F1F8]">
                  Repository health
                </h2>
                <p className="mt-1 text-xs text-[#80778F]">
                  Latest health score for each analyzed repository
                </p>
              </div>

              {loading ? (
                <div className="h-[260px] animate-pulse rounded-xl bg-[#211B2C]" />
              ) : healthChartData.length === 0 ? (
                <div className="flex h-[260px] items-center justify-center text-xs text-[#80778F]">
                  No completed repository scores available yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={healthChartData}
                    margin={{ top: 8, right: 8, left: -20, bottom: 8 }}
                  >
                    <CartesianGrid
                      stroke="#352D40"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#80778F", fontSize: 11 }}
                      axisLine={{ stroke: "#403354" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: "#80778F", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "#2B2535", opacity: 0.5 }}
                      contentStyle={{
                        backgroundColor: "#211B2C",
                        border: "1px solid #403354",
                        borderRadius: 12,
                        color: "#F4F1F8",
                      }}
                      formatter={(value) => [`${value}/100`, "Health score"]}
                    />
                    <Bar
                      dataKey="health"
                      name="Health score"
                      fill="#A78BFA"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>

          {/* Recent repositories */}
          <section className="overflow-hidden rounded-2xl border border-[#2B2535] bg-[#15121B]">
            <div className="flex items-center justify-between border-b border-[#2B2535] px-5 py-5">
              <div>
                <h2 className="text-sm font-medium text-[#F4F1F8]">
                  Recent repositories
                </h2>
                <p className="mt-1 text-xs text-[#80778F]">
                  Your latest analyzed repositories
                </p>
              </div>

              <Link
                href="/dashboard/analyses"
                className="flex items-center gap-1 text-xs text-[#B9A2FF] transition hover:text-white"
              >
                View all <ArrowRight size={13} />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-xl bg-[#211B2C]"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="flex items-start gap-3 p-6">
                <AlertCircle size={18} className="mt-0.5 text-[#EF646C]" />
                <div>
                  <p className="text-sm font-medium text-[#EAE3F5]">
                    Couldn't load dashboard data
                  </p>
                  <p className="mt-1 text-xs text-[#91899F]">{error}</p>
                  <button
                    onClick={loadDashboard}
                    disabled={loading}
                    className="mt-3 inline-flex items-center gap-2 text-xs text-[#B9A2FF] hover:text-white"
                  >
                    <RefreshCw size={12} />
                    Retry
                  </button>
                </div>
              </div>
            ) : uniqueRepositories.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#403354] bg-[#211A2B]">
                  <GitBranch size={21} className="text-[#B9A2FF]" />
                </div>
                <h3 className="mt-4 text-sm font-medium text-[#EAE3F5]">
                  No repositories analyzed yet
                </h3>
                <p className="mt-2 max-w-sm text-xs leading-5 text-[#80778F]">
                  Analyze your first GitHub repository to see your engineering
                  insights and workspace metrics here.
                </p>
                <Link
                  href="/dashboard/repositories"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#7955D9] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#8968E5]"
                >
                  Analyze repository
                  <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div>
                {uniqueRepositories.slice(0, 5).map((repository, index) => {
                  const score = repository.healthScore;
                  const scoreColor =
                    score === null
                      ? "#80778F"
                      : score >= 85
                        ? "#8BA9D9"
                        : score >= 70
                          ? "#E4C36A"
                          : "#EF646C";

                  return (
                    <motion.div
                      key={repository.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex flex-col gap-3 border-b border-[#2B2535] px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#342D40] bg-[#211B2C]">
                          <GitBranch size={17} className="text-[#B9A2FF]" />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/dashboard/analyses/${repository.id}`}
                            className="truncate text-sm font-medium text-[#EAE3F5] hover:text-[#C4A8FF]"
                          >
                            {repository.repositoryName}
                          </Link>
                          <p className="mt-1 text-xs text-[#80778F]">
                            Analyzed {formatDate(repository.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-5 pl-[52px] sm:pl-0">
                        <span className="rounded-md border border-[#403354] bg-[#211B2C] px-2 py-1 text-[10px] capitalize text-[#B9A2FF]">
                          {repository.status}
                        </span>

                        <div className="min-w-[65px]">
                          <p className="text-[10px] text-[#80778F]">Health</p>
                          <p
                            className="mt-1 text-sm font-semibold"
                            style={{ color: scoreColor }}
                          >
                            {score === null ? "—" : `${score}/100`}
                          </p>
                        </div>

                        <div className="min-w-[55px]">
                          <p className="text-[10px] text-[#80778F]">Findings</p>
                          <p className="mt-1 text-sm font-medium text-[#EAE3F5]">
                            {repository.totalFindings}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

          <p className="text-center text-[10px] text-[#716980]">
            RepoMind AI · Repository Intelligence Platform
          </p>
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
