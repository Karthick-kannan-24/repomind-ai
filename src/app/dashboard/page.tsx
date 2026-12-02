
"use client";

import { motion } from "motion/react";
import {
  GitBranch,
  ShieldAlert,
  Activity,
  Clock,
  Sparkles,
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

        <main className="mx-auto max-w-[1600px] space-y-8 px-5 pb-28 pt-8 sm:px-8">
          {/* Welcome */}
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

            <AgentStatus />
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
