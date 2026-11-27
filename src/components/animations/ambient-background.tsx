
"use client";

import { motion } from "motion/react";

export function AmbientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Subtle grid */}
      <div className="rm-grid-bg absolute inset-0 opacity-60" />

      {/* Main ambient light */}
      <motion.div
        animate={{
          x: [0, 35, -20, 0],
          y: [0, -20, 25, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute left-1/2 top-[-180px] h-[550px] w-[750px] -translate-x-1/2 rounded-full bg-[#6040aa]/20 blur-[130px]"
      />

      {/* Secondary glow */}
      <motion.div
        animate={{
          x: [0, 20, 0],
          opacity: [0.4, 0.7, 0.4],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute right-[-180px] top-[280px] h-[350px] w-[350px] rounded-full bg-[#37245d]/20 blur-[120px]"
      />

      {/* Bottom atmosphere */}
      <div className="absolute bottom-[-200px] left-[10%] h-[400px] w-[600px] rounded-full bg-[#4c3679]/10 blur-[130px]" />
    </div>
  );
}
