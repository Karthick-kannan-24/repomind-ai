
"use client";

import { motion } from "motion/react";
import { ShieldCheck, Network, Code2, Eye, Sparkles } from "lucide-react";

const agents = [
  { name: "Security Agent", description: "Vulnerability patterns", icon: ShieldCheck, color: "#EF646C" },
  { name: "Architecture Agent", description: "Structure & dependencies", icon: Network, color: "#B9A2FF" },
  { name: "Code Quality Agent", description: "Maintainability & performance", icon: Code2, color: "#8BA9D9" },
  { name: "UI/UX Agent", description: "Interface & accessibility", icon: Eye, color: "#E4C36A" },
];

export function AgentStatus() {
  return (
    <div className="rm-card-hover overflow-hidden rounded-2xl border border-[#2B2535] bg-[#15121B]">
      <div className="border-b border-[#2B2535] px-5 py-5">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-[#B9A2FF]" />
          <h2 className="text-sm font-medium text-[#F4F1F8]">AI agent team</h2>
        </div>
        <p className="mt-1 text-xs text-[#80778F]">
          Specialized intelligence modules
        </p>
      </div>

      <div className="space-y-1 p-3">
        {agents.map((agent, index) => {
          const Icon = agent.icon;

          return (
            <motion.div
              key={agent.name}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08 }}
              className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-white/[0.025]"
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${agent.color}12` }}
              >
                <Icon size={16} style={{ color: agent.color }} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[#D7D0E2]">{agent.name}</p>
                <p className="mt-1 truncate text-[10px] text-[#80778F]">
                  {agent.description}
                </p>
              </div>

              <div className="h-1.5 w-1.5 rounded-full bg-[#6FBA92]" />
            </motion.div>
          );
        })}
      </div>

      <div className="mx-4 mb-4 rounded-xl border border-[#2B2535] bg-[#100D17] p-4">
        <p className="text-xs text-[#B9A2FF]">How the team works</p>
        <p className="mt-2 text-xs leading-5 text-[#91899F]">
          Agents review different engineering dimensions. Their findings are
          combined into one prioritized report.
        </p>
      </div>
    </div>
  );
}
