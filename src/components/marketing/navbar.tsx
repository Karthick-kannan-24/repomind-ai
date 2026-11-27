
"use client";

import { motion } from "motion/react";
import { ArrowUpRight, GitBranch, Sparkles } from "lucide-react";

const links = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#workflow" },
  { label: "Technology", href: "#technology" },
];

export function Navbar() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative z-30 border-b border-white/[0.04]"
    >
      <div className="rm-container flex h-[76px] items-center justify-between">
        {/* Brand */}
        <a href="/" className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[#7955d9] shadow-[0_0_25px_rgba(121,85,217,0.25)]">
            <Sparkles size={17} className="text-white" />
          </div>

          <span className="text-[17px] font-semibold tracking-tight">
            RepoMind
            <span className="ml-1 text-[#ad96f3]">AI</span>
          </span>
        </a>

        {/* Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[13px] text-[#9c95a9] transition-colors duration-200 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action */}
        <a
          href="#analyze"
          className="group inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[13px] transition-all hover:border-[#7955d9]/50 hover:bg-[#7955d9]/10"
        >
          <GitBranch size={15} />
          <span className="hidden sm:inline">Analyze repository</span>
          <span className="sm:hidden">Analyze</span>
          <ArrowUpRight
            size={14}
            className="text-[#a997e9] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      </div>
    </motion.header>
  );
}
