"use client";

import { useEffect, useState } from "react";
import { getAnalysisHistory } from "@/lib/api";
import type { AnalysisHistoryItem } from "@/types/analysis-api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Bell,
  LogOut,
  Loader2,
  UserRound,
  CheckCheck,
  X,
} from "lucide-react";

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
  const {
    jobs,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
  } = useAnalysisJobs();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<AnalysisHistoryItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  useEffect(() => {
    function handleSearchShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen((current) => !current);
      }

      if (event.key === "Escape") {
        setIsSearchOpen(false);
      }
    }

    window.addEventListener("keydown", handleSearchShortcut);

    return () => {
      window.removeEventListener("keydown", handleSearchShortcut);
    };
  }, []);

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

  async function openSearch() {
    setIsSearchOpen(true);
    setSearchQuery("");
    setSearchError("");
    setIsSearching(true);

    try {
      const response = await getAnalysisHistory();
      setSearchResults(response.data ?? []);
    } catch (error) {
      setSearchError(
        error instanceof Error
          ? error.message
          : "Unable to load search results.",
      );
    } finally {
      setIsSearching(false);
    }
  }

  const filteredSearchResults = searchResults
    .filter((item) => {
      const query = searchQuery.trim().toLowerCase();

      return (
        item.repositoryName.toLowerCase().includes(query) ||
        item.repositoryUrl.toLowerCase().includes(query)
      );
    })
    .slice(0, 8);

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
        <h2 className="mt-1 text-sm font-medium text-[#F4F1F8]">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={openSearch}
          className="hidden items-center gap-2 rounded-xl border border-[#2B2535] bg-[#15121B] px-3 py-2.5 transition hover:border-[#493A62] md:flex"
        >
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

        <div className="relative">
          <button
            type="button"
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={isNotificationsOpen}
            onClick={() => setIsNotificationsOpen((current) => !current)}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#2B2535] bg-[#15121B] text-[#A49BAF] transition hover:border-[#493A62] hover:text-white"
          >
            <Bell size={16} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#7955D9] px-1 text-[9px] font-semibold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#15121B] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#F4F1F8]">
                    Notifications
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#80778F]">
                    {unreadCount} unread
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="flex items-center gap-1 text-[11px] text-[#B9A2FF] transition hover:text-white"
                    >
                      <CheckCheck size={13} />
                      Mark all read
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label="Close notifications"
                    onClick={() => setIsNotificationsOpen(false)}
                    className="text-[#80778F] transition hover:text-white"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {notifications.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Bell size={22} className="mx-auto text-[#62596F]" />
                  <p className="mt-3 text-sm text-[#C5BDCE]">
                    You're all caught up
                  </p>
                  <p className="mt-1 text-xs text-[#80778F]">
                    Repository analysis updates will appear here.
                  </p>
                </div>
              ) : (
                <>
                  <div className="max-h-[380px] overflow-y-auto">
                    {notifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(notification.id);
                          setIsNotificationsOpen(false);

                          if (notification.analysisId) {
                            router.push(
                              `/dashboard/analyses/${notification.analysisId}`,
                            );
                          } else {
                            router.push("/dashboard/repositories");
                          }
                        }}
                        className={`flex w-full gap-3 border-b border-white/[0.05] px-4 py-3 text-left transition hover:bg-white/[0.04] ${
                          !notification.read ? "bg-[#7955D9]/[0.07]" : ""
                        }`}
                      >
                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            notification.type === "COMPLETED"
                              ? "bg-emerald-400"
                              : notification.type === "FAILED"
                                ? "bg-red-400"
                                : "bg-[#B9A2FF]"
                          }`}
                        />

                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#F4F1F8]">
                              {notification.title}
                            </span>
                            {!notification.read && (
                              <span className="shrink-0 text-[9px] text-[#B9A2FF]">
                                NEW
                              </span>
                            )}
                          </span>

                          <span className="mt-1 block text-xs leading-5 text-[#A49BAF]">
                            {notification.message}
                          </span>

                          <span className="mt-1.5 block text-[10px] text-[#71697E]">
                            {new Date(notification.createdAt).toLocaleString()}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="flex justify-end border-t border-white/[0.07] px-4 py-2.5">
                    <button
                      type="button"
                      onClick={clearNotifications}
                      className="text-[11px] text-[#91899F] transition hover:text-red-400"
                    >
                      Clear all
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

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
      {isSearchOpen && (
        <div className="absolute inset-x-0 top-full z-50 border-b border-white/[0.08] bg-[#0B0910]/95 p-4 shadow-2xl backdrop-blur-xl sm:px-8">
          <div className="mx-auto max-w-2xl">
            <div className="flex items-center gap-3 rounded-xl border border-[#493A62] bg-[#15121B] px-4">
              <Search size={17} className="shrink-0 text-[#B9A2FF]" />
              <input
                autoFocus
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search repositories or analyses..."
                className="h-12 w-full bg-transparent text-sm text-[#F4F1F8] outline-none placeholder:text-[#80778F]"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="text-xs text-[#91899F] transition hover:text-white"
              >
                ESC
              </button>
            </div>

            <div className="mt-3 max-h-80 overflow-y-auto">
              {isSearching ? (
                <p className="px-3 py-5 text-center text-xs text-[#91899F]">
                  Loading analyses...
                </p>
              ) : searchError ? (
                <p
                  role="alert"
                  className="px-3 py-5 text-center text-xs text-red-400"
                >
                  {searchError}
                </p>
              ) : filteredSearchResults.length > 0 ? (
                filteredSearchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsSearchOpen(false);
                      router.push(`/dashboard/analyses/${item.id}`);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left transition hover:bg-white/[0.05]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F4F1F8]">
                        {item.repositoryName}
                      </p>
                      <p className="mt-1 truncate text-xs text-[#80778F]">
                        {item.repositoryUrl}
                      </p>
                    </div>
                    <span className="ml-3 shrink-0 rounded-md bg-[#7955D9]/15 px-2 py-1 text-[10px] capitalize text-[#B9A2FF]">
                      {item.status}
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-5 text-center text-xs text-[#91899F]">
                  {searchQuery.trim()
                    ? "No matching repositories or analyses found."
                    : "No analysis history available."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
