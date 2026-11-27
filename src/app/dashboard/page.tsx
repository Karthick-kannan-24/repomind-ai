
"use client";

import { motion } from "motion/react";
import {
  GitBranch,
  ShieldAlert,
  Activity,
  Clock,
  Sparkles,
  Plus,
  ArrowRight,
} from "lucide-react";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { MetricCard } from "@/components/dashboard/metric-card";
import { RepositoryCard } from "@/components/dashboard/repository-card";
import { AgentStatus } from "@/components/dashboard/agent-status";
import { MobileNav } from "@/components/dashboard/mobile-nav";

const metrics = [
  {
    title: "Repositories analyzed",
    value: "12",
    description: "Repositories in workspace",
    icon: GitBranch,
  },
  {
    title: "Issues identified",
    value: "48",
    description: "Findings across reports",
    icon: ShieldAlert,
  },
  {
    title: "Average health score",
    value: "82/100",
    description: "Overall code health",
    icon: Activity,
  },
  {
    title: "Analyses completed",
    value: "09",
    description: "Completed this month",
    icon: Clock,
  },
];

const repoData = [
  {
    name: "commerce-platform",
    owner: "acme-dev",
    language: "TypeScript",
    score: 86,
    issues: 12,
    updated: "2 hours ago",
  },
  {
    name: "payment-service",
    owner: "acme-dev",
    language: "JavaScript",
    score: 72,
    issues: 18,
    updated: "Yesterday",
  },
  {
    name: "dashboard-web",
    owner: "acme-dev",
    language: "TypeScript",
    score: 94,
    issues: 4,
    updated: "2 days ago",
  },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#0B0910] text-[#F4F1F8]">
      <AppSidebar />

      <div className="lg:pl-[250px]">
        <Topbar />

        <main className="mx-auto max-w-[1600px] space-y-8 px-5 pb-28 pt-8 sm:px-8 sm:pb-28">
          {/* Welcome */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl border border-[#403354] bg-gradient-to-br from-[#1C152B] via-[#17121F] to-[#15121B] p-6 sm:p-8"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#7955D9]/10 blur-[90px]" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles size={14} className="text-[#B9A2FF]" />
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#B9A2FF]">
                    Repository Intelligence
                  </span>
                </div>

                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Your engineering overview.
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-[#A49BAF]">
                  Understand your codebase, discover potential risks, and make
                  smarter engineering decisions with RepoMind AI.
                </p>
              </div>

              <motion.a
                href="#analyze"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#7955D9] px-4 py-3 text-sm font-medium transition hover:bg-[#8869E8]"
              >
                <Plus size={16} />
                Analyze repository
              </motion.a>
            </div>
          </motion.section>

          {/* Metrics */}
          <section>
            <div className="mb-4">
              <h2 className="text-sm font-medium text-[#EAE3F5]">
                Workspace activity
              </h2>
              <p className="mt-1 text-xs text-[#80778F]">
                Your workspace at a glance
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric, index) => (
                <MetricCard key={metric.title} {...metric} index={index} />
              ))}
            </div>
          </section>

          {/* Repository list + agents */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            {/* Repository panel */}
            <div className="overflow-hidden rounded-2xl border border-[#2B2535] bg-[#15121B]">
              <div className="flex items-center justify-between border-b border-[#2B2535] px-5 py-5">
                <div>
                  <h2 className="text-sm font-medium text-[#F4F1F8]">
                    Recent repositories
                  </h2>
                  <p className="mt-1 text-xs text-[#80778F]">
                    Your latest analysis activity
                  </p>
                </div>

                <a
                  href="/dashboard/repositories"
                  className="flex items-center gap-1 text-xs text-[#B9A2FF] transition hover:text-white"
                >
                  View all <ArrowRight size={13} />
                </a>
              </div>

              {repoData.map((repo, index) => (
                <RepositoryCard key={repo.name} {...repo} index={index} />
              ))}
            </div>

            {/* Agents */}
            <AgentStatus />
          </section>

          {/* Analyze repository */}
          <section
            id="analyze"
            className="scroll-mt-24 rounded-2xl border border-dashed border-[#45365F] bg-[#15121B]/70 px-6 py-10 text-center sm:px-10"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7955D9]/10">
              <GitBranch size={20} className="text-[#B9A2FF]" />
            </div>

            <h2 className="mt-4 text-lg font-medium">
              Analyze a new repository
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#91899F]">
              Start with a public GitHub repository. RepoMind will inspect its
              codebase and generate an engineering report.
            </p>

            <div className="mx-auto mt-6 flex max-w-lg flex-col gap-3 sm:flex-row">
              <input
                type="url"
                placeholder="https://github.com/owner/repository"
                className="min-w-0 flex-1 rounded-xl border border-[#342D40] bg-[#100D17] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#716980] focus:border-[#7955D9]"
              />

              <button
                disabled
                className="flex items-center justify-center gap-2 rounded-xl bg-[#7955D9] px-4 py-3 text-sm font-medium text-white opacity-60"
              >
                Analyze <ArrowRight size={15} />
              </button>
            </div>

            <p className="mt-3 text-[10px] text-[#716980]">
              GitHub scanning will be implemented on Day 2.
            </p>
          </section>

          <p className="text-center text-[10px] text-[#716980]">
            RepoMind AI · Demo dashboard · Sample data only
          </p>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
