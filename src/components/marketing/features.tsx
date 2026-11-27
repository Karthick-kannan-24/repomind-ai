
"use client";

import { motion } from "motion/react";
import {
  ShieldCheck,
  Network,
  Code2,
  Eye,
  ArrowUpRight,
} from "lucide-react";

const featureItems = [
  {
    number: "01",
    title: "Security intelligence",
    icon: ShieldCheck,
    description:
      "Surface potential vulnerabilities, insecure coding patterns, exposed secrets and risky configurations.",
    tags: ["Risk detection", "Evidence", "Remediation"],
  },
  {
    number: "02",
    title: "Architecture insights",
    icon: Network,
    description:
      "Map project structure, discover dependencies and understand how different parts of your system connect.",
    tags: ["Structure", "Dependencies", "Design"],
  },
  {
    number: "03",
    title: "Code quality",
    icon: Code2,
    description:
      "Identify maintainability issues, repeated logic, poor error handling and performance opportunities.",
    tags: ["Maintainability", "Performance", "Patterns"],
  },
  {
    number: "04",
    title: "UI / UX review",
    icon: Eye,
    description:
      "Evaluate frontend accessibility, responsive behavior, visual consistency and user experience.",
    tags: ["Accessibility", "Responsive", "UI review"],
  },
];

export function Features() {
  return (
    <section id="features" className="relative border-t border-white/[0.05] py-24">
      <div className="rm-container">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-[650px]"
        >
          <p className="text-xs font-medium tracking-[0.18em] text-[#a891e9]">
            FOUR SPECIALIZED AGENTS
          </p>

          <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            Your repository,
            <br />
            viewed from every angle.
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#9891a5] sm:text-base">
            Each agent focuses on a different engineering discipline.
            Together, they turn a complex codebase into a clear,
            prioritized improvement plan.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {featureItems.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.article
                key={feature.number}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.09,
                }}
                whileHover={{ y: -4 }}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#15121b] p-6 transition-colors hover:border-[#7955d9]/35 sm:p-7"
              >
                <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-[#7955d9]/[0.035] blur-[65px] transition-colors group-hover:bg-[#7955d9]/[0.09]" />

                <div className="relative flex items-start justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl border border-[#7955d9]/20 bg-[#7955d9]/[0.08]">
                    <Icon size={19} className="text-[#b3a0ed]" />
                  </div>

                  <span className="font-mono text-xs text-[#6f687b]">
                    {feature.number}
                  </span>
                </div>

                <h3 className="relative mt-6 text-lg font-semibold tracking-tight">
                  {feature.title}
                </h3>

                <p className="relative mt-3 min-h-[72px] text-sm leading-6 text-[#9991a6]">
                  {feature.description}
                </p>

                <div className="relative mt-5 flex flex-wrap gap-2">
                  {feature.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/[0.06] bg-white/[0.025] px-2.5 py-1.5 text-[10px] text-[#8e879e]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="relative mt-6 flex items-center justify-between border-t border-white/[0.05] pt-4">
                  <span className="text-xs text-[#827a91]">
                    Specialized analysis
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="text-[#827a91] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#b5a0ef]"
                  />
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
