"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  UserRound,
  Mail,
  CalendarDays,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  KeyRound,
} from "lucide-react";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { ApiError, changePassword, getCurrentUser } from "@/lib/api";
import type { AuthUser } from "@/lib/api";
import { useToast } from "@/components/ui/toast-provider";

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Unknown date";
  }

  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete: string;
}

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
}: PasswordFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-xs font-medium text-[#C7BED4]">
        {label}
      </label>

      <div className="flex items-center rounded-xl border border-[#342D40] bg-[#100D16] transition focus-within:border-[#7955D9]">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          required
          maxLength={128}
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#F4F1F8] outline-none placeholder:text-[#716980]"
          placeholder={`Enter ${label.toLowerCase()}`}
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg text-[#80778F] transition hover:bg-white/[0.05] hover:text-white"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();

  const { showSuccess, showError } = useToast();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accountError, setAccountError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [accountRetry, setAccountRetry] = useState(0);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      setIsLoading(true);
      setAccountError("");

      try {
        const response = await getCurrentUser();

        if (!response.success || !response.user) {
          throw new Error("Unable to retrieve account information.");
        }

        if (active) {
          setUser(response.user);
        }
      } catch (error) {
        if (!active) return;

        if (error instanceof ApiError && error.status === 401) {
          router.replace("/signin");
          return;
        }

        setAccountError(
          error instanceof Error
            ? error.message
            : "Unable to load account information.",
        );

        showError(
          error instanceof Error
            ? error.message
            : "Unable to load account information.",
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadAccount();

    return () => {
      active = false;
    };
  }, [router, accountRetry]);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);


async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setPasswordError("");
  setPasswordSuccess("");

  const showValidationError = (message: string) => {
    setPasswordError(message);
    showError(message);
  };

  if (newPassword.length < 8) {
    showValidationError("New password must be at least 8 characters.");
    return;
  }

  if (newPassword.length > 128) {
    showValidationError("New password cannot exceed 128 characters.");
    return;
  }

  if (newPassword !== confirmPassword) {
    showValidationError("New passwords do not match.");
    return;
  }

  if (currentPassword === newPassword) {
    showValidationError(
      "New password must be different from your current password.",
    );
    return;
  }

  try {
    setIsSaving(true);

    const response = await changePassword(currentPassword, newPassword);

    if (!response.success) {
      throw new Error(response.error ?? "Unable to change password.");
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    const successMessage =
      "Password changed successfully. Redirecting to sign in...";

    setPasswordSuccess(successMessage);
    showSuccess("Password changed successfully.");

    redirectTimer.current = setTimeout(() => {
      router.replace("/signin");
    }, 1500);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      router.replace("/signin");
      return;
    }

    const message =
      error instanceof Error
        ? error.message
        : "Unable to change password. Please try again.";

    setPasswordError(message);
    showError(message);
  } finally {
    setIsSaving(false);
  }
}


  return (
    <div className="min-h-screen bg-[#0B0910] text-[#F4F1F8]">
      <AppSidebar />

      <div className="lg:pl-[250px]">
        <Topbar title="Settings" breadcrumb="Workspace / Settings" />

        <main className="mx-auto max-w-[1200px] space-y-8 px-5 pb-28 pt-7 sm:px-8">
          {/* Page heading */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-2 text-xs text-[#80778F]">
              <span>Workspace</span>
              <span>/</span>
              <span className="text-[#B9A2FF]">Settings</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#F7F3FC] sm:text-3xl">
              Account settings
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#A49BAF]">
              Manage your profile information and keep your account secure.
            </p>
          </motion.section>

          {/* Account profile */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="overflow-hidden rounded-2xl border border-[#2B2535] bg-[#15121B]"
          >
            <div className="relative overflow-hidden border-b border-[#2B2535] px-5 py-6 sm:px-7">
              <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[#7955D9]/10 blur-3xl" />

              <div className="relative flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#7955D9]/30 bg-gradient-to-br from-[#7955D9]/30 to-[#211A2B]">
                  <UserRound size={25} className="text-[#C5B1FF]" />
                </div>

                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[#F4F1F8]">
                    Account profile
                  </h2>

                  <p className="mt-1 text-xs text-[#91899F]">
                    Your RepoMind AI account information
                  </p>
                </div>

                <div className="ml-auto hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-1.5 sm:flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-medium text-emerald-400">
                    Account active
                  </span>
                </div>
              </div>
            </div>

            {accountError && (
              <div
                role="alert"
                className="m-5 flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-2 text-xs text-red-300">
                  <AlertCircle size={16} />
                  {accountError}
                </div>

                <button
                  type="button"
                  onClick={() => setAccountRetry((value) => value + 1)}
                  className="w-fit rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10"
                >
                  Retry
                </button>
              </div>
            )}

            <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-3">
              {isLoading ? (
                <>
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-28 animate-pulse rounded-xl bg-[#211B2C]"
                    />
                  ))}
                </>
              ) : user ? (
                <>
                  <div className="rounded-xl border border-[#342D40] bg-[#191520] p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7955D9]/10">
                      <Mail size={17} className="text-[#B9A2FF]" />
                    </div>

                    <p className="mt-4 text-[10px] font-medium uppercase tracking-wider text-[#80778F]">
                      Email address
                    </p>

                    <p className="mt-1 break-all text-sm text-[#EAE3F5]">
                      {user.email}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#342D40] bg-[#191520] p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7955D9]/10">
                      <ShieldCheck size={17} className="text-[#B9A2FF]" />
                    </div>

                    <p className="mt-4 text-[10px] font-medium uppercase tracking-wider text-[#80778F]">
                      Account ID
                    </p>

                    <p className="mt-1 break-all font-mono text-xs text-[#C7B8DE]">
                      {user.id}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#342D40] bg-[#191520] p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7955D9]/10">
                      <CalendarDays size={17} className="text-[#B9A2FF]" />
                    </div>

                    <p className="mt-4 text-[10px] font-medium uppercase tracking-wider text-[#80778F]">
                      Member since
                    </p>

                    <p className="mt-1 text-sm text-[#EAE3F5]">
                      {formatDate(user.createdAt)}
                    </p>
                  </div>
                </>
              ) : !accountError ? (
                <p className="text-sm text-[#91899F]">
                  Account information is unavailable.
                </p>
              ) : null}
            </div>
          </motion.section>

          {/* Security settings */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="overflow-hidden rounded-2xl border border-[#2B2535] bg-[#15121B]"
          >
            <div className="flex items-center gap-3 border-b border-[#2B2535] px-5 py-5 sm:px-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#403354] bg-[#211A2B]">
                <LockKeyhole size={18} className="text-[#B9A2FF]" />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[#F4F1F8]">
                  Security settings
                </h2>

                <p className="mt-1 text-xs text-[#80778F]">
                  Update your password to protect your account.
                </p>
              </div>
            </div>

            <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#7955D9]/20 bg-[#7955D9]/10">
                  <KeyRound size={19} className="text-[#B9A2FF]" />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[#F4F1F8]">
                  Change password
                </h3>

                <p className="mt-2 max-w-sm text-xs leading-6 text-[#91899F]">
                  Choose a strong password that you do not use on other
                  websites. Your current password is required to confirm this
                  change.
                </p>

                <div className="mt-5 rounded-xl border border-[#342D40] bg-[#191520] p-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={15} className="text-[#B9A2FF]" />
                    <span className="text-xs font-medium text-[#EAE3F5]">
                      Password requirements
                    </span>
                  </div>

                  <ul className="mt-3 space-y-2 text-[11px] text-[#91899F]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[#8F78C8]" />
                      At least 8 characters
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[#8F78C8]" />
                      Maximum 128 characters
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[#8F78C8]" />
                      Must differ from current password
                    </li>
                  </ul>
                </div>
              </div>

              <form onSubmit={handleChangePassword}>
                <fieldset
                  disabled={isSaving || Boolean(passwordSuccess)}
                  className="space-y-5"
                >
                  <PasswordField
                    label="Current password"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    visible={showCurrent}
                    onToggle={() => setShowCurrent((value) => !value)}
                    autoComplete="current-password"
                  />

                  <PasswordField
                    label="New password"
                    value={newPassword}
                    onChange={setNewPassword}
                    visible={showNew}
                    onToggle={() => setShowNew((value) => !value)}
                    autoComplete="new-password"
                  />

                  <PasswordField
                    label="Confirm new password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    visible={showConfirm}
                    onToggle={() => setShowConfirm((value) => !value)}
                    autoComplete="new-password"
                  />

                  {passwordError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3 text-xs leading-5 text-red-300"
                    >
                      <AlertCircle size={15} className="mt-0.5 shrink-0" />
                      {passwordError}
                    </div>
                  )}

                  {passwordSuccess && (
                    <div
                      role="status"
                      className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3 text-xs leading-5 text-emerald-300"
                    >
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                      {passwordSuccess}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 border-t border-[#342D40] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[10px] text-[#716980]">
                      Your password is securely hashed before storage.
                    </p>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7955D9] px-5 py-3 text-xs font-semibold text-white shadow-[0_5px_20px_rgba(121,85,217,0.16)] transition hover:bg-[#8869E8] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSaving ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <LockKeyhole size={15} />
                      )}

                      {isSaving ? "Updating password..." : "Update password"}
                    </button>
                  </div>
                </fieldset>
              </form>
            </div>
          </motion.section>

          <p className="pb-3 text-center text-[10px] text-[#716980]">
            RepoMind AI · Repository Intelligence Platform
          </p>
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
