
"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GitBranch,
  ShieldCheck,
  Layers,
  Settings,
  Sparkles,
} from "lucide-react";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Repositories", href: "/dashboard/repositories", icon: GitBranch },
  { label: "Analyses", href: "/dashboard/analyses", icon: Layers },
  { label: "Security", href: "/dashboard/security", icon: ShieldCheck },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] flex-col border-r border-white/[0.06] bg-[#0D0A12] px-5 py-6 lg:flex">
      <a href="/" className="mb-10 flex items-center gap-3 px-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7955D9] shadow-[0_0_24px_rgba(121,85,217,0.2)]">
          <Sparkles size={18} className="text-white" />
        </div>

        <div>
          <h1 className="text-[15px] font-semibold text-[#F4F1F8]">
            RepoMind <span className="text-[#B9A2FF]">AI</span>
          </h1>
          <p className="mt-0.5 text-[9px] tracking-[0.15em] text-[#8F879F]">
            REPOSITORY INTELLIGENCE
          </p>
        </div>
      </a>

      <p className="mb-3 px-3 text-[10px] font-medium uppercase tracking-[0.16em] text-[#716A80]">
        Workspace
      </p>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;

          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <motion.a
              key={item.label}
              href={item.href}
              whileHover={{ x: 2 }}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                active
                  ? "border border-[#7955D9]/20 bg-[#7955D9]/10 text-[#C5B1FF]"
                  : "text-[#A49BAF] hover:bg-white/[0.04] hover:text-[#F4F1F8]"
              }`}
            >
              <Icon size={17} strokeWidth={1.8} />
              {item.label}

              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#B9A2FF]" />
              )}
            </motion.a>
          );
        })}
      </nav>

      <div className="mt-auto mb-4 rounded-2xl border border-[#2B2535] bg-[#15121B] p-4">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-[#B9A2FF]" />
          <span className="text-xs font-medium text-[#EAE3F5]">
            AI Engineering Team
          </span>
        </div>

        <p className="mt-2 text-xs leading-5 text-[#91899F]">
          Four specialized agents ready to inspect your codebase.
        </p>

        <div className="mt-3 flex gap-1.5">
          {["#EF646C", "#B9A2FF", "#8BA9D9", "#E4C36A"].map((color, i) => (
            <div
              key={i}
              className="h-1.5 flex-1 rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <a
        href="/dashboard/settings"
        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#A49BAF] transition hover:bg-white/[0.04] hover:text-white"
      >
        <Settings size={17} />
        Settings
      </a>

      <div className="mt-3 border-t border-white/[0.06] pt-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#7955D9] to-[#B9A2FF] text-xs font-semibold text-white">
            KK
          </div>

          <div>
            <p className="text-xs font-medium text-[#EAE3F5]">
              Developer Workspace
            </p>
            <p className="text-[10px] text-[#80778F]">Personal workspace</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
