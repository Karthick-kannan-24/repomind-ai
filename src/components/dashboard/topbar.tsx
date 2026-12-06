
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Bell, LogOut, Loader2, UserRound } from "lucide-react";

import { getCurrentUser, logoutUser, type AuthUser } from "@/lib/api";
import { useAnalysisJobs } from "@/components/analysis/analysis-jobs-provider";

interface TopbarProps {
  title?: string;
  breadcrumb?: string;
}

export function Topbar({
  title = "Dashboard",
  breadcrumb = "Workspace / Overview",
}: TopbarProps) {
  const router = useRouter();
  const { jobs } = useAnalysisJobs();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((response) => {
        if (active && response.user) {
          setUser(response.user);
        }
      })
      .catch(() => {
        // AuthGuard handles expired sessions.
      });

    return () => {
      active = false;
    };
  }, []);

  const activeJob = jobs.find(
    (job) => job.status === "PENDING" || job.status === "RUNNING",
  );


  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);
    setSignOutError("");

    try {
      await logoutUser();

      setUser(null);
      setIsSigningOut(false);

      router.replace("/signin");
      router.refresh();
    } catch {
      setSignOutError("Sign out failed. Please try again.");
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[0.06] bg-[#0B0910]/85 px-5 backdrop-blur-xl sm:px-8">
      <div>
        <p className="text-[11px] text-[#8F879F]">{breadcrumb}</p>
        <h2 className="mt-1 text-sm font-medium text-[#F4F1F8]">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <button className="hidden items-center gap-2 rounded-xl border border-[#2B2535] bg-[#15121B] px-3 py-2.5 transition hover:border-[#493A62] md:flex">
          <Search size={15} className="text-[#80778F]" />
          <span className="text-xs text-[#80778F]">Search</span>
          <kbd className="ml-4 rounded border border-[#342D40] px-1.5 py-0.5 text-[10px] text-[#91899F]">
            ⌘ K
          </kbd>
        </button>

        {activeJob && (
          <Link
            href="/dashboard/repositories"
            title={activeJob.currentStep || "Analysis in progress"}
            className="hidden items-center gap-2 rounded-xl border border-[#7955D9]/30 bg-[#7955D9]/10 px-3 py-2.5 transition hover:border-[#7955D9] sm:flex"
          >
            <Loader2 size={14} className="animate-spin text-[#B9A2FF]" />
            <span className="max-w-[130px] truncate text-xs text-[#D6C9F5]">
              {activeJob.repositoryName ||
                activeJob.repositoryUrl.split("/").slice(-1)[0]}
            </span>
            <span className="text-xs font-medium tabular-nums text-[#B9A2FF]">
              {activeJob.progress}%
            </span>
          </Link>
        )}

        <button
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2B2535] bg-[#15121B] text-[#A49BAF] transition hover:text-white"
        >
          <Bell size={16} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#B9A2FF]" />
        </button>

        {user && (
          <div
            title={`${user.username} · ${user.email}`}
            className="hidden items-center gap-2 rounded-xl border border-[#2B2535] bg-[#15121B] px-3 py-2 sm:flex"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-[#7955D9]/20 text-[#B9A2FF]">
              <UserRound size={14} />
            </span>
            <span className="max-w-[120px] truncate text-xs font-medium text-[#F4F1F8]">
              {user.username}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="flex items-center gap-2 rounded-xl border border-[#2B2535] bg-[#15121B] px-3.5 py-2.5 text-xs font-medium text-[#A49BAF] transition hover:border-red-500/40 hover:text-red-400 disabled:opacity-50"
        >
          <LogOut size={15} />
          <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>

      {signOutError && (
        <p
          role="alert"
          className="absolute right-5 top-full mt-2 text-xs text-red-400"
        >
          {signOutError}
        </p>
      )}
    </header>
  );
}
