
"use client";

import { motion } from "motion/react";
import { ArrowRight, GitBranch, ScanSearch, Sparkles, FileText } from "lucide-react";

const steps = [
  {
    icon: GitBranch,
    number: "01",
    title: "Connect a repository",
    description: "Start with a public GitBranch repository URL.",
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

export function Workflow() {
  return (
    <section id="workflow" className="border-t border-white/[0.05] py-24">
      <div className="rm-container">
        <div className="rounded-3xl border border-[#332940] bg-gradient-to-br from-[#1b1527] via-[#15121a] to-[#100e12] p-7 sm:p-10 lg:p-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-medium tracking-[0.18em] text-[#aa94e9]">
              A SIMPLE WORKFLOW
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              From repository to
              <span className="text-[#b5a0ef]"> recommendations.</span>
            </h2>
          </motion.div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.1 }}
                  className="relative"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex size-11 items-center justify-center rounded-xl border border-[#7955d9]/20 bg-[#7955d9]/10">
                      <Icon size={18} className="text-[#b5a0ef]" />
                    </div>

                    <span className="font-mono text-xs text-[#6f687b]">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-5 text-sm font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#958da2]">
                    {step.description}
                  </p>

                  {index !== steps.length - 1 && (
                    <ArrowRight className="absolute -right-5 top-4 hidden size-4 text-[#51465e] lg:block" />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
