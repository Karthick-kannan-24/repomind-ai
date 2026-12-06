
"use client";

import { motion, useReducedMotion } from "motion/react";

export function AmbientBackground() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Subtle grid */}
      <div className="rm-grid-bg absolute inset-0 opacity-60" />

      {/* Main ambient light */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: [0, 45, -25, 0],
                y: [0, -25, 30, 0],
                scale: [1, 1.1, 0.96, 1],
                opacity: [0.45, 0.7, 0.5, 0.45],
              }
        }
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute left-1/2 top-[-180px] h-[550px] w-[750px] -translate-x-1/2 rounded-full bg-[#6040aa]/20 blur-[130px]"
      />

      {/* Secondary glow */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: [0, 35, 0],
                y: [0, 20, -10, 0],
                opacity: [0.3, 0.65, 0.4, 0.3],
                scale: [1, 1.12, 0.95, 1],
              }
        }
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute right-[-180px] top-[280px] h-[350px] w-[350px] rounded-full bg-[#7955d9]/[0.12] blur-[120px]"
      />

      {/* Bottom atmosphere */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: [0, 30, -20, 0],
                opacity: [0.3, 0.55, 0.35, 0.3],
              }
        }
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-[-200px] left-[10%] h-[400px] w-[600px] rounded-full bg-[#4c3679]/10 blur-[130px]"
      />

      {/* Floating ambient particles */}
      {!shouldReduceMotion &&
        [
          { left: "16%", top: "22%", delay: 0 },
          { left: "78%", top: "18%", delay: 1.5 },
          { left: "65%", top: "58%", delay: 3 },
          { left: "28%", top: "72%", delay: 2 },
          { left: "88%", top: "82%", delay: 4 },
        ].map((particle, index) => (
          <motion.span
            key={index}
            animate={{
              y: [0, -16, 0],
              opacity: [0.15, 0.55, 0.15],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 5 + index,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute size-1 rounded-full bg-[#b9a2ff]"
            style={{
              left: particle.left,
              top: particle.top,
            }}
          />
        ))}
    </div>
  );
}
