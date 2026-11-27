
"use client";

import { motion } from "motion/react";
import { Search, Bell, Plus } from "lucide-react";

export function Topbar() {
  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[0.06] bg-[#0B0910]/85 px-5 backdrop-blur-xl sm:px-8">
      <div>
        <p className="text-[11px] text-[#8F879F]">Workspace / Overview</p>
        <h2 className="mt-1 text-sm font-medium text-[#F4F1F8]">
          Dashboard
        </h2>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <button className="hidden items-center gap-2 rounded-xl border border-[#2B2535] bg-[#15121B] px-3 py-2.5 transition hover:border-[#493A62] md:flex">
          <Search size={15} className="text-[#80778F]" />
          <span className="text-xs text-[#80778F]">Search</span>
          <kbd className="ml-4 rounded border border-[#342D40] px-1.5 py-0.5 text-[10px] text-[#91899F]">
            ⌘ K
          </kbd>
        </button>

        {/* Notifications */}
        <button
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2B2535] bg-[#15121B] text-[#A49BAF] transition hover:text-white"
        >
          <Bell size={16} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#B9A2FF]" />
        </button>

        {/* New analysis */}
        <motion.a
          href="#analyze"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2 rounded-xl bg-[#7955D9] px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-[#8869E8]"
        >
          <Plus size={15} />
          <span className="hidden sm:inline">New analysis</span>
        </motion.a>
      </div>
    </header>
  );
}
