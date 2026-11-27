
"use client";

import { motion } from "motion/react";
import { GitBranch, ArrowUpRight, CircleAlert } from "lucide-react";

interface RepositoryCardProps {
  name: string;
  owner: string;
  language: string;
  score: number;
  issues: number;
  updated: string;
  index?: number;
}

export function RepositoryCard({
  name,
  owner,
  language,
  score,
  issues,
  updated,
  index = 0,
}: RepositoryCardProps) {
  const scoreColor =
    score >= 85 ? "#8BA9D9" : score >= 70 ? "#E4C36A" : "#EF646C";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ backgroundColor: "rgba(255,255,255,0.015)" }}
      className="rm-card-hover flex flex-col gap-4 border-b border-[#2B2535] px-5 py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#342D40] bg-[#211B2C]">
          <GitBranch size={17} className="text-[#B9A2FF]" />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-medium text-[#EAE3F5]">
            {name}
          </h3>
          <p className="mt-1 text-xs text-[#80778F]">
            {owner} · Updated {updated}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-5 sm:justify-end">
        <span className="rounded-md border border-[#2B2535] bg-[#211B2C] px-2 py-1 text-[10px] text-[#A49BAF]">
          {language}
        </span>

        <div className="min-w-[54px]">
          <p className="text-[10px] text-[#80778F]">Health</p>
          <p className="mt-1 text-sm font-semibold" style={{ color: scoreColor }}>
            {score}/100
          </p>
        </div>

        <div className="min-w-[54px]">
          <p className="text-[10px] text-[#80778F]">Issues</p>
          <p className="mt-1 flex items-center gap-1 text-sm font-medium text-[#EAE3F5]">
            <CircleAlert size={13} className="text-[#E4C36A]" />
            {issues}
          </p>
        </div>

        <ArrowUpRight size={15} className="hidden text-[#80778F] sm:block" />
      </div>
    </motion.div>
  );
}
