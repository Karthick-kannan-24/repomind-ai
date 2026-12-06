
"use client";

import { motion } from "motion/react";
import {
  ShieldCheck,
  Network,
  Code2,
  Eye,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

const featureItems = [
  {
    number: "01",
    title: "Security intelligence",
    icon: ShieldCheck,
    description:
      "Surface potential vulnerabilities, insecure coding patterns, exposed secrets and risky configurations.",
    tags: ["Risk detection", "Evidence", "Remediation"],
    accent: "#b49bf5",
  },
  {
    number: "02",
    title: "Architecture insights",
    icon: Network,
    description:
      "Map project structure, discover dependencies and understand how different parts of your system connect.",
    tags: ["Structure", "Dependencies", "Design"],
    accent: "#a58ae7",
  },
  {
    number: "03",
    title: "Code quality",
    icon: Code2,
    description:
      "Identify maintainability issues, repeated logic, poor error handling and performance opportunities.",
    tags: ["Maintainability", "Performance", "Patterns"],
    accent: "#9479d8",
  },
  {
    number: "04",
    title: "UI / UX review",
    icon: Eye,
    description:
      "Evaluate frontend accessibility, responsive behavior, visual consistency and user experience.",
    tags: ["Accessibility", "Responsive", "UI review"],
    accent: "#c2b1f1",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 35, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.65,
      ease: "easeOut" as const,
    },
  },
};

export function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden border-t border-white/[0.05] py-24"
    >
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute -left-40 top-20 size-[350px] rounded-full bg-[#7955d9]/[0.055] blur-[120px]" />

      <div className="rm-container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-[650px]"
        >
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#a891e9]">
            <Sparkles size={14} />
            FOUR SPECIALIZED AGENTS
          </div>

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

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="mt-12 grid gap-4 sm:grid-cols-2"
        >
          {featureItems.map((feature) => {
            const Icon = feature.icon;

            return (
              <motion.article
                key={feature.number}
                variants={cardVariants}
                whileHover={{
                  y: -7,
                  transition: { duration: 0.25 },
                }}
                className="group relative isolate overflow-hidden rounded-2xl border border-white/[0.07] bg-[#15121b] p-6 transition-colors duration-500 hover:border-[#7955d9]/40 sm:p-7"
              >
                {/* Hover glow */}
                <div
                  className="pointer-events-none absolute -right-16 -top-16 -z-10 size-52 rounded-full opacity-0 blur-[75px] transition-opacity duration-700 group-hover:opacity-100"
                  style={{ backgroundColor: feature.accent + "30" }}
                />

                {/* Subtle hover highlight */}
                <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[#7955d9]/[0.07] via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="relative flex items-start justify-between">
                  <motion.div
                    whileHover={{ rotate: -8, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="flex size-12 items-center justify-center rounded-xl border border-[#7955d9]/20 bg-[#7955d9]/[0.08]"
                  >
                    <Icon
                      size={20}
                      style={{ color: feature.accent }}
                    />
                  </motion.div>

                  <span className="font-mono text-xs text-[#6f687b] transition-colors group-hover:text-[#b9a7ed]">
                    {feature.number}
                  </span>
                </div>

                <h3 className="relative mt-6 text-lg font-semibold tracking-tight transition-colors duration-300 group-hover:text-[#cbbafa]">
                  {feature.title}
                </h3>

                <p className="relative mt-3 min-h-[72px] text-sm leading-6 text-[#9991a6]">
                  {feature.description}
                </p>

                <div className="relative mt-5 flex flex-wrap gap-2">
                  {feature.tags.map((tag, index) => (
                    <motion.span
                      key={tag}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.35,
                        delay: 0.25 + index * 0.08,
                      }}
                      className="rounded-md border border-white/[0.06] bg-white/[0.025] px-2.5 py-1.5 text-[10px] text-[#8e879e] transition-colors group-hover:border-[#7955d9]/20 group-hover:bg-[#7955d9]/[0.06]"
                    >
                      {tag}
                    </motion.span>
                  ))}
                </div>

                <div className="relative mt-6 flex items-center justify-between border-t border-white/[0.05] pt-4">
                  <span className="text-xs text-[#827a91]">
                    Specialized analysis
                  </span>

                  <motion.div
                    whileHover={{ x: 3, y: -3 }}
                    className="text-[#827a91] transition-colors group-hover:text-[#b5a0ef]"
                  >
                    <ArrowUpRight size={17} />
                  </motion.div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
