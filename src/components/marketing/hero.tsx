
"use client";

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
  ScanSearch,
} from "lucide-react";

const agents = [
  { name: "Security analysis", icon: ShieldCheck, color: "#b49bf5" },
  { name: "Architecture mapping", icon: Network, color: "#a58ae7" },
  { name: "Code quality", icon: Code2, color: "#9479d8" },
  { name: "UI / UX review", icon: Eye, color: "#c2b1f1" },
];

const capabilities = [
  "Repository structure & dependencies",
  "Potential security weaknesses",
  "Maintainability & code patterns",
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.13,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" as const },
  },
};

export function Hero() {
  return (
    <section
      id="analyze"
      className="relative overflow-hidden px-5 pb-24 pt-20 md:pt-28"
    >
      {/* Hero atmosphere */}
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-[#7955d9]/[0.09] blur-[150px]" />

      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute left-1/2 top-[120px] -z-10 size-[600px] -translate-x-1/2 rounded-full border border-[#7955d9]/[0.07]"
      />

      <div className="rm-container">
        {/* Hero content */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-[900px] text-center"
        >
          <motion.div
            variants={itemVariants}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#7955d9]/25 bg-[#7955d9]/[0.08] px-3.5 py-2 text-xs text-[#b9a7ed]"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#a58ae7] opacity-40" />
              <span className="relative inline-flex size-2 rounded-full bg-[#a58ae7]" />
            </span>
            AI-powered repository intelligence
            <Sparkles size={13} />
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="font-display text-[44px] font-semibold leading-[1.07] tracking-[-0.045em] sm:text-6xl lg:text-[78px]"
          >
            Understand your code.
            <br />
            <motion.span
              initial={{ backgroundPosition: "100% 50%" }}
              animate={{ backgroundPosition: "0% 50%" }}
              transition={{ duration: 1.8, delay: 0.5, ease: "easeInOut" }}
              className="rm-text-gradient bg-[length:200%_auto]"
            >
              Elevate your engineering.
            </motion.span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mx-auto mt-6 max-w-[650px] text-[15px] leading-7 text-[#9c95a9] sm:text-base sm:leading-8"
          >
            Your AI engineering team analyzes your GitHub repository for
            security risks, architecture, code quality and UI/UX—then
            turns complexity into actionable insights.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-10 flex justify-center"
          >
            <motion.a
              href="/signup"
              whileHover={{ y: -4, scale: 1.035 }}
              whileTap={{ scale: 0.97 }}
              className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#7955d9] px-7 text-sm font-medium text-white shadow-[0_8px_35px_rgba(121,85,217,0.25)] transition-shadow hover:bg-[#886ce3] hover:shadow-[0_12px_45px_rgba(121,85,217,0.4)]"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative">Get started</span>
              <ArrowRight
                size={16}
                className="relative transition-transform duration-300 group-hover:translate-x-1"
              />
            </motion.a>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-[#777184]"
          >
            <span>Public GitHub repositories</span>
            <span className="text-[#393342]">•</span>
            <span>Evidence-based findings</span>
            <span className="text-[#393342]">•</span>
            <span>Actionable recommendations</span>
          </motion.div>
        </motion.div>

        {/* Product preview */}
        <motion.div
          initial={{ opacity: 0, y: 65, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            delay: 0.65,
            duration: 1,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mx-auto mt-20 max-w-[1050px]"
        >
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative"
          >
            {/* Outer glow */}
            <div className="absolute -inset-6 rounded-[35px] bg-[#7955d9]/[0.12] blur-3xl" />

            <div className="relative overflow-hidden rounded-2xl border border-[#493966]/80 bg-[#100e14] shadow-[0_35px_120px_rgba(0,0,0,0.5)]">
              {/* Animated scan light */}
              <motion.div
                aria-hidden="true"
                animate={{ x: ["-100%", "200%"] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  repeatDelay: 4,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute inset-y-0 z-20 w-1/3 bg-gradient-to-r from-transparent via-[#a58ae7]/[0.045] to-transparent"
              />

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

                <div className="flex items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-1">
                  <span className="size-1.5 animate-pulse rounded-full bg-[#9b80e0]" />
                  <span className="text-[10px] tracking-wide text-[#a99bbd]">
                    AI PREVIEW
                  </span>
                </div>
              </div>

              {/* Agent cards */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:p-5"
              >
                {agents.map((agent, i) => {
                  const Icon = agent.icon;

                  return (
                    <motion.div
                      key={agent.name}
                      variants={itemVariants}
                      whileHover={{
                        y: -5,
                        borderColor: "rgba(165,138,231,0.4)",
                      }}
                      className="rounded-xl border border-white/[0.06] bg-[#19151f] p-3.5 transition-colors sm:p-4"
                    >
                      <motion.div
                        animate={{ scale: [1, 1.12, 1] }}
                        transition={{
                          duration: 3,
                          delay: i * 0.45,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="w-fit"
                      >
                        <Icon size={18} style={{ color: agent.color }} />
                      </motion.div>

                      <p className="mt-3 text-xs font-medium text-[#e5dfed]">
                        {agent.name}
                      </p>

                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="size-1.5 animate-pulse rounded-full bg-[#8d75c7]" />
                        <span className="text-[10px] text-[#82798f]">
                          Ready to analyze
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Lower preview */}
              <div className="grid gap-3 px-4 pb-4 sm:grid-cols-[1.15fr_0.85fr] sm:px-5 sm:pb-5">
                {/* Analysis capabilities */}
                <div className="rounded-xl border border-white/[0.06] bg-[#19151f] p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[#e7e0ef]">
                      Analysis capabilities
                    </p>
                    <Activity size={14} className="text-[#8d75c7]" />
                  </div>

                  <div className="mt-5 space-y-4">
                    {capabilities.map((item, i) => (
                      <motion.div
                        key={item}
                        initial={{ opacity: 0, x: -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: 1.2 + i * 0.2,
                          duration: 0.5,
                        }}
                        className="flex items-center gap-3"
                      >
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#7955d9]/10">
                          <Check size={13} className="text-[#b6a0ed]" />
                        </div>
                        <span className="text-xs text-[#a49bae]">
                          {item}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Summary card */}
                <div className="relative flex min-h-[180px] flex-col justify-between overflow-hidden rounded-xl border border-[#493966] bg-gradient-to-br from-[#241a37] via-[#1b1623] to-[#141116] p-5">
                  <motion.div
                    animate={{
                      scale: [1, 1.25, 1],
                      opacity: [0.12, 0.25, 0.12],
                    }}
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute -right-20 -top-20 size-48 rounded-full bg-[#7955d9] blur-[80px]"
                  />

                  <div className="relative">
                    <p className="flex items-center gap-2 text-[10px] tracking-[0.15em] text-[#b8a5e9]">
                      <ScanSearch size={13} />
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

                  <div className="relative mt-5 flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {agents.map((agent) => (
                        <div
                          key={agent.name}
                          className="flex size-7 items-center justify-center rounded-full border-2 border-[#21192d] bg-[#352747]"
                        >
                          <agent.icon
                            size={12}
                            style={{ color: agent.color }}
                          />
                        </div>
                      ))}
                    </div>
                    <span className="text-[10px] text-[#b0a4c2]">
                      4 specialized AI agents
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <p className="mt-5 text-center text-[11px] text-[#6f687b]">
            Concept preview — sample UI only, not actual analysis results
          </p>
        </motion.div>
      </div>
    </section>
  );
}
