
"use client";

import { motion } from "motion/react";
import {
  ArrowRight,
  GitBranch,
  ScanSearch,
  Sparkles,
  FileText,
} from "lucide-react";

const steps = [
  {
    icon: GitBranch,
    number: "01",
    title: "Connect a repository",
    description: "Start with a public GitHub repository URL.",
  },
  {
    icon: ScanSearch,
    number: "02",
    title: "Inspect the codebase",
    description: "Discover its structure and collect relevant source files.",
  },
  {
    icon: Sparkles,
    number: "03",
    title: "Run AI analysis",
    description: "Specialized agents independently review the repository.",
  },
  {
    icon: FileText,
    number: "04",
    title: "Explore the report",
    description: "Review evidence, findings, priorities and recommendations.",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.18,
    },
  },
};

const stepVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
    },
  },
};

export function Workflow() {
  return (
    <section
      id="workflow"
      className="relative overflow-hidden border-t border-white/[0.05] py-24"
    >
      <div className="pointer-events-none absolute -right-40 top-20 size-[350px] rounded-full bg-[#7955d9]/[0.07] blur-[120px]" />

      <div className="rm-container">
        <div className="relative overflow-hidden rounded-3xl border border-[#332940] bg-gradient-to-br from-[#1b1527] via-[#15121a] to-[#100e12] p-7 sm:p-10 lg:p-12">
          {/* Ambient glow */}
          <motion.div
            aria-hidden="true"
            animate={{
              x: [0, 35, 0],
              y: [0, -20, 0],
              opacity: [0.15, 0.3, 0.15],
            }}
            transition={{
              duration: 9,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-[#7955d9]/20 blur-[100px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative"
          >
            <p className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#aa94e9]">
              <Sparkles size={14} />
              A SIMPLE WORKFLOW
            </p>

            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              From repository to
              <span className="text-[#b5a0ef]">
                {" "}recommendations.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#958da2]">
              Four straightforward steps turn your codebase into
              actionable engineering intelligence.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="relative mt-12 grid gap-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7"
          >
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.number}
                  variants={stepVariants}
                  className="group relative"
                >
                  {/* Connecting line */}
                  {index !== steps.length - 1 && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ scaleX: 0, opacity: 0 }}
                      whileInView={{ scaleX: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.7,
                        delay: 0.5 + index * 0.18,
                      }}
                      className="absolute left-[54px] top-[22px] hidden h-px w-[calc(100%-48px)] origin-left bg-gradient-to-r from-[#7955d9]/60 to-[#7955d9]/10 lg:block"
                    />
                  )}

                  <div className="flex items-center justify-between">
                    <motion.div
                      whileHover={{
                        scale: 1.12,
                        rotate: -8,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 15,
                      }}
                      className="relative flex size-11 items-center justify-center rounded-xl border border-[#7955d9]/25 bg-[#7955d9]/10 transition-colors duration-300 group-hover:border-[#a58ae7]/60 group-hover:bg-[#7955d9]/20"
                    >
                      <Icon
                        size={18}
                        className="text-[#b5a0ef] transition-colors group-hover:text-white"
                      />

                      <motion.span
                        aria-hidden="true"
                        animate={{ opacity: [0, 0.5, 0] }}
                        transition={{
                          duration: 2.5,
                          repeat: Infinity,
                          delay: index * 0.4,
                        }}
                        className="absolute inset-0 rounded-xl border border-[#b5a0ef]/50"
                      />
                    </motion.div>

                    <span className="font-mono text-xs text-[#6f687b] transition-colors group-hover:text-[#b5a0ef]">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-5 text-sm font-semibold transition-colors duration-300 group-hover:text-[#c7b5f5]">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#958da2]">
                    {step.description}
                  </p>

                  {index !== steps.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="absolute -right-5 top-4 hidden size-4 text-[#51465e] lg:block"
                    />
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
