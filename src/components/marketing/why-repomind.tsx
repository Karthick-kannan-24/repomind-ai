
"use client";

import { motion } from "motion/react";
import {
  ShieldCheck,
  Network,
  Bot,
  ListChecks,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

const benefits = [
  {
    number: "01",
    icon: ShieldCheck,
    title: "Catch risks before they grow",
    description:
      "Identify potential vulnerabilities, exposed secrets and risky coding patterns before they become bigger problems.",
  },
  {
    number: "02",
    icon: Network,
    title: "Understand your codebase",
    description:
      "Explore architecture, dependencies and project structure without manually digging through every file.",
  },
  {
    number: "03",
    icon: Bot,
    title: "Specialized AI perspectives",
    description:
      "Get focused reviews from security, architecture, code quality and UI/UX analysis agents.",
  },
  {
    number: "04",
    icon: ListChecks,
    title: "Know what to improve next",
    description:
      "Turn analysis results into clear findings, evidence and prioritized engineering recommendations.",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
    },
  },
};

export function WhyRepoMind() {
  return (
    <section
      id="why-repomind"
      className="relative overflow-hidden border-t border-white/[0.05] py-24"
    >
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute -left-40 top-1/3 size-[350px] rounded-full bg-[#7955d9]/[0.07] blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-[300px] rounded-full bg-[#7955d9]/[0.05] blur-[110px]" />

      <div className="rm-container">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mx-auto max-w-[680px] text-center"
        >
          <div className="flex items-center justify-center gap-2 text-xs font-medium tracking-[0.18em] text-[#a891e9]">
            <Sparkles size={14} />
            WHY REPOMIND AI
          </div>

          <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            More than a code scanner.
            <br />
            <span className="text-[#b5a0ef]">
              Engineering intelligence.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#9891a5] sm:text-base">
            Understanding a repository takes more than finding issues.
            RepoMind AI brings multiple engineering perspectives together
            to help you understand, evaluate and improve your codebase.
          </p>
        </motion.div>

        {/* Benefits */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-14 grid gap-4 sm:grid-cols-2"
        >
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <motion.article
                key={benefit.number}
                variants={itemVariants}
                whileHover={{ y: -5 }}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#15121b] p-6 transition-all duration-500 hover:border-[#7955d9]/40 sm:p-7"
              >
                {/* Hover glow */}
                <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#7955d9]/10 opacity-0 blur-[75px] transition-opacity duration-700 group-hover:opacity-100" />

                <div className="relative flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl border border-[#7955d9]/20 bg-[#7955d9]/[0.08] transition-all duration-300 group-hover:scale-110 group-hover:border-[#a58ae7]/40 group-hover:bg-[#7955d9]/[0.15]">
                    <Icon size={19} className="text-[#b5a0ef]" />
                  </div>

                  <span className="font-mono text-xs text-[#6f687b] transition-colors group-hover:text-[#b9a7ed]">
                    {benefit.number}
                  </span>
                </div>

                <div className="relative mt-6 flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold tracking-tight transition-colors group-hover:text-[#cbbafa]">
                    {benefit.title}
                  </h3>

                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-[#6f687b] transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#b5a0ef]"
                  />
                </div>

                <p className="relative mt-3 max-w-md text-sm leading-6 text-[#9991a6]">
                  {benefit.description}
                </p>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
