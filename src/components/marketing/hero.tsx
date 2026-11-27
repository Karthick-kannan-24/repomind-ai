
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  GitBranch,
  ShieldCheck,
  Network,
  Code2,
  Eye,
  Activity,
  Sparkles,
  Check,
} from "lucide-react";

const agents = [
  { name: "Security analysis", icon: ShieldCheck, color: "#b49bf5" },
  { name: "Architecture mapping", icon: Network, color: "#a58ae7" },
  { name: "Code quality", icon: Code2, color: "#9479d8" },
  { name: "UI / UX review", icon: Eye, color: "#c2b1f1" },
];

export function Hero() {
  const [repoUrl, setRepoUrl] = useState("");

  const handleAnalyze = () => {
    if (!repoUrl.trim()) return;

    // Temporary UI behavior. Real API integration comes later.
    window.location.href = `/dashboard?repo=${encodeURIComponent(repoUrl.trim())}`;
  };

  return (
    <section id="analyze" className="relative px-5 pb-24 pt-20 md:pt-28">
      <div className="rm-container">
        {/* Hero content */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mx-auto max-w-[900px] text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#7955d9]/25 bg-[#7955d9]/[0.08] px-3.5 py-2 text-xs text-[#b9a7ed]"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#a58ae7] opacity-40" />
              <span className="relative inline-flex size-2 rounded-full bg-[#a58ae7]" />
            </span>
            AI-powered repository intelligence
          </motion.div>

          <h1 className="font-display text-[44px] font-semibold leading-[1.07] tracking-[-0.045em] sm:text-6xl lg:text-[78px]">
            Understand your code.
            <br />
            <span className="rm-text-gradient">Elevate your engineering.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-[650px] text-[15px] leading-7 text-[#9c95a9] sm:text-base sm:leading-8">
            Your AI engineering team analyzes your GitBranch repository for
            security risks, architecture, code quality and UI/UX—then
            turns complexity into actionable insights.
          </p>

          {/* URL input */}
          <motion.div
            whileHover={{ y: -1 }}
            className="rm-glass rm-glow mx-auto mt-10 max-w-[690px] rounded-2xl p-2"
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <GitBranch size={19} className="shrink-0 text-[#92889f]" />
                <input
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAnalyze();
                  }}
                  placeholder="https://GitBranch.com/owner/repository"
                  className="h-12 w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-[#6f687b]"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleAnalyze}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#7955d9] px-5 text-sm font-medium text-white transition-colors hover:bg-[#886ce3]"
              >
                Analyze repository
                <ArrowRight size={15} />
              </motion.button>
            </div>
          </motion.div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-[#777184]">
            <span>Public GitBranch repositories</span>
            <span className="text-[#393342]">•</span>
            <span>Evidence-based findings</span>
            <span className="text-[#393342]">•</span>
            <span>Actionable recommendations</span>
          </div>
        </motion.div>

        {/* Product visual */}
        <motion.div
          initial={{ opacity: 0, y: 45, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
          className="mx-auto mt-20 max-w-[1050px]"
        >
          <div className="relative">
            {/* Outer glow */}
            <div className="absolute -inset-5 rounded-[30px] bg-[#6140a7]/[0.07] blur-3xl" />

            <div className="relative overflow-hidden rounded-2xl border border-[#332a40] bg-[#100e14] shadow-[0_30px_100px_rgba(0,0,0,0.4)]">
              {/* Window header */}
              <div className="flex h-14 items-center justify-between border-b border-white/[0.06] px-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-7 items-center justify-center rounded-lg bg-[#7955d9]/15">
                    <Sparkles size={14} className="text-[#b7a2ee]" />
                  </div>
                  <span className="text-xs font-medium text-[#e6e0ed]">
                    Repository intelligence
                  </span>
                </div>

                <span className="rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[10px] tracking-wide text-[#80788d]">
                  PRODUCT PREVIEW
                </span>
              </div>

              {/* Agent cards */}
              <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:p-5">
                {agents.map((agent, i) => {
                  const Icon = agent.icon;

                  return (
                    <motion.div
                      key={agent.name}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.65 + i * 0.12 }}
                      className="rounded-xl border border-white/[0.06] bg-[#19151f] p-3.5 sm:p-4"
                    >
                      <Icon size={17} style={{ color: agent.color }} />
                      <p className="mt-3 text-xs font-medium text-[#e5dfed]">
                        {agent.name}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-[#8d75c7]" />
                        <span className="text-[10px] text-[#82798f]">
                          Ready to analyze
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Lower preview */}
              <div className="grid gap-3 px-4 pb-4 sm:grid-cols-[1.15fr_0.85fr] sm:px-5 sm:pb-5">
                {/* Analysis list */}
                <div className="rounded-xl border border-white/[0.06] bg-[#19151f] p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[#e7e0ef]">
                      Analysis capabilities
                    </p>
                    <Activity size={14} className="text-[#8d75c7]" />
                  </div>

                  <div className="mt-5 space-y-4">
                    {[
                      "Repository structure & dependencies",
                      "Potential security weaknesses",
                      "Maintainability & code patterns",
                    ].map((item, i) => (
                      <motion.div
                        key={item}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9 + i * 0.15 }}
                        className="flex items-center gap-3"
                      >
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#7955d9]/10">
                          <Check size={13} className="text-[#b6a0ed]" />
                        </div>
                        <span className="text-xs text-[#a49bae]">{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Summary card */}
                <div className="relative flex min-h-[180px] flex-col justify-between overflow-hidden rounded-xl border border-[#493966] bg-gradient-to-br from-[#241a37] via-[#1b1623] to-[#141116] p-5">
                  <div className="absolute -right-20 -top-20 size-48 rounded-full bg-[#7955d9]/15 blur-[80px]" />

                  <div className="relative">
                    <p className="text-[10px] tracking-[0.15em] text-[#b8a5e9]">
                      ENGINEERING INTELLIGENCE
                    </p>
                    <h3 className="mt-3 font-display text-xl font-semibold leading-7">
                      Clarity for
                      <br />
                      every codebase.
                    </h3>
                    <p className="mt-3 text-xs leading-5 text-[#a9a0b5]">
                      Four perspectives. One engineering report.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-[#6f687b]">
            Concept preview — sample UI only, not actual analysis results
          </p>
        </motion.div>
      </div>
    </section>
  );
}
