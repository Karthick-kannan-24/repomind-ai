
"use client";

import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  index?: number;
}

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  index = 0,
}: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      whileHover={{ y: -3 }}
      className="group rm-card-hover rm-card-highlight rounded-2xl border border-[#2B2535] bg-[#15121B] p-5"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#9C95A9]">{title}</p>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7955D9]/10">
          <Icon
            size={17}
            className="text-[#B9A2FF] transition group-hover:scale-110"
          />
        </div>
      </div>

      <h3 className="mt-5 text-3xl font-semibold tracking-tight text-[#F4F1F8]">
        {value}
      </h3>

      <p className="mt-2 text-xs text-[#80778F]">{description}</p>
    </motion.div>
  );
}
