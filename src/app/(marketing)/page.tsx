
import { AmbientBackground } from "@/components/animations/ambient-background";
import { Navbar } from "@/components/marketing/navbar";
import { Hero } from "@/components/marketing/hero";
import { Features } from "@/components/marketing/features";
import { Workflow } from "@/components/marketing/workflow";
import { GitBranch, Sparkles } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden">
      <AmbientBackground />

      <Navbar />
      <Hero />
      <Features />
      <Workflow />

      {/* Footer */}
      <footer className="border-t border-white/[0.05] px-6 py-8">
        <div className="rm-container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <a href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#7955d9]">
              <Sparkles size={15} />
            </span>
            <span className="text-sm font-semibold">
              RepoMind <span className="text-[#a992e9]">AI</span>
            </span>
          </a>

          <p className="text-xs text-[#797286]">
            AI-powered engineering intelligence for your codebase.
          </p>

          <a
            href="https://GitBranch.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[#8c849a] transition hover:text-white"
          >
            <GitBranch size={15} />
            GitBranch
          </a>
        </div>
      </footer>
    </main>
  );
}
