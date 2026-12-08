"use client";

import { Suspense, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPassword, validateResetToken, ApiError } from "@/lib/api";
import {
  Sparkles,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";

type TokenStatus = "checking" | "valid" | "invalid" | "error";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const { showSuccess, showError } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [tokenStatus, setTokenStatus] = useState<TokenStatus>("checking");

  useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => {
      setError("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [error]);

  useEffect(() => {
    let cancelled = false;

    if (!token) {
      setTokenStatus("invalid");
      return;
    }

    setTokenStatus("checking");

    async function checkToken() {
      try {
        await validateResetToken(token);

        if (!cancelled) {
          setTokenStatus("valid");
        }
      } catch (err) {
        if (cancelled) return;

        if (
          err instanceof ApiError &&
          err.message === "This password reset link is invalid or has expired."
        ) {
          setTokenStatus("invalid");
        } else {
          setTokenStatus("error");
        }
      }
    }

    void checkToken();

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const showValidationError = (message: string) => {
      setError(message);
      showError(message);
    };

    if (tokenStatus !== "valid") {
      showValidationError("Please use a valid password reset link.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      showValidationError("Password must be between 8 and 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showValidationError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      await resetPassword(token, password);
      setIsSuccess(true);
      showSuccess("Your password has been updated successfully.");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to reset your password. Please try again.";

      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0910] px-5 py-12 text-[#F4F1F8]">
      <div className="pointer-events-none absolute -left-40 -top-40 size-96 rounded-full bg-[#7955D9]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 size-96 rounded-full bg-[#7955D9]/10 blur-[120px]" />

      <div className="relative w-full max-w-[440px]">
        <Link href="/" className="mb-10 flex items-center justify-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#7955d9]">
            <Sparkles size={19} />
          </span>
          <span className="text-xl font-semibold">
            RepoMind <span className="text-[#ad96f3]">AI</span>
          </span>
        </Link>

        <section className="rounded-2xl border border-white/[0.08] bg-[#15121B] p-7 shadow-2xl sm:p-9">
          {isSuccess ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 size={27} />
              </div>

              <h1 className="text-2xl font-semibold tracking-tight">
                Password updated
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#9c95a9]">
                Your password has been reset successfully. Sign in with your new
                password to continue.
              </p>

              <button
                type="button"
                onClick={() => router.replace("/signin")}
                className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#7955d9] text-sm font-medium transition hover:bg-[#886ce3]"
              >
                Go to sign in
                <ArrowRight size={16} />
              </button>
            </div>
          ) : tokenStatus === "checking" ? (
            <div className="py-8 text-center">
              <Loader2
                className="mx-auto mb-4 animate-spin text-[#ad96f3]"
                size={28}
              />
              <h1 className="text-xl font-semibold">Verifying reset link</h1>
              <p className="mt-2 text-sm text-[#9c95a9]">
                Please wait while we verify your link.
              </p>
            </div>
          ) : tokenStatus === "invalid" || tokenStatus === "error" ? (
            <div className="py-4 text-center">
              <h1 className="text-2xl font-semibold tracking-tight">
                {tokenStatus === "invalid"
                  ? "Invalid or expired link"
                  : "Unable to verify link"}
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#9c95a9]">
                {tokenStatus === "invalid"
                  ? "This password reset link is invalid, expired, or has already been used."
                  : "We couldn't verify your reset link. Please try again later."}
              </p>

              <Link
                href="/forgot-password"
                className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#7955d9] text-sm font-medium transition hover:bg-[#886ce3]"
              >
                Request a new reset link
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-7">
                <h1 className="text-2xl font-semibold tracking-tight">
                  Reset your password
                </h1>
                <p className="mt-2 text-sm text-[#9c95a9]">
                  Choose a new password for your RepoMind AI account.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm text-[#c5bdcf]"
                  >
                    New password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 8 characters"
                      className="h-12 w-full rounded-lg border border-white/10 bg-[#0B0910] px-4 pr-12 text-sm outline-none transition focus:border-[#7955d9]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((previous) => !previous)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-3 flex items-center text-[#9c95a9] hover:text-white"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm text-[#c5bdcf]"
                  >
                    Confirm new password
                  </label>

                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      maxLength={128}
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="Re-enter your new password"
                      className="h-12 w-full rounded-lg border border-white/10 bg-[#0B0910] px-4 pr-12 text-sm outline-none transition focus:border-[#7955d9]"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((previous) => !previous)
                      }
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-3 flex items-center text-[#9c95a9] hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#7955d9] text-sm font-medium transition hover:bg-[#886ce3] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Updating password...
                    </>
                  ) : (
                    <>
                      Reset password
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-7 text-center text-sm text-[#9c95a9]">
                <Link
                  href="/forgot-password"
                  className="font-medium text-[#b49bf5] hover:text-white"
                >
                  Request a new reset link
                </Link>
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#0B0910] text-[#9c95a9]">
          <Loader2 className="animate-spin" />
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
