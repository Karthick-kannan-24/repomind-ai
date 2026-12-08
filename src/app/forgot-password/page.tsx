
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { forgotPassword, ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/toast-provider";
import { Sparkles, ArrowRight, Loader2, MailCheck } from "lucide-react";

export default function ForgotPasswordPage() {
  const { showSuccess, showError } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => {
      setError("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [error]);

async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setError("");

  const trimmedEmail = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!trimmedEmail) {
    const message = "Please enter your email address.";
    setError(message);
    showError(message);
    return;
  }

  if (!emailRegex.test(trimmedEmail) || trimmedEmail.length > 254) {
    const message = "Please enter a valid email address.";
    setError(message);
    showError(message);
    return;
  }

  setIsLoading(true);

  try {
    await forgotPassword(trimmedEmail);
    setIsSubmitted(true);
    showSuccess("If your account exists, a password reset link is on its way.");
  } catch (err) {
    const message =
      err instanceof ApiError
        ? err.message
        : "Unable to process your request. Please try again.";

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
          {isSubmitted ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-[#7955D9]/15 text-[#b49bf5]">
                <MailCheck size={27} />
              </div>

              <h1 className="text-2xl font-semibold tracking-tight">
                Check your email
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#9c95a9]">
                If an account exists with{" "}
                <span className="text-[#F4F1F8]">{email}</span>, you will receive
                a password reset link shortly.
              </p>

              <p className="mt-3 text-xs text-[#716a7d]">
                Check your spam folder too. The link expires after 30 minutes.
              </p>

              <Link
                href="/signin"
                className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#7955d9] text-sm font-medium transition hover:bg-[#886ce3]"
              >
                Back to sign in
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-7">
                <h1 className="text-2xl font-semibold tracking-tight">
                  Forgot your password?
                </h1>
                <p className="mt-2 text-sm leading-6 text-[#9c95a9]">
                  Enter your registered email address and we'll send you a link
                  to reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm text-[#c5bdcf]"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-lg border border-white/10 bg-[#0B0910] px-4 text-sm outline-none transition focus:border-[#7955d9]"
                  />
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
                      Sending reset link...
                    </>
                  ) : (
                    <>
                      Send reset link
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-7 text-center text-sm text-[#9c95a9]">
                Remember your password?{" "}
                <Link
                  href="/signin"
                  className="font-medium text-[#b49bf5] hover:text-white"
                >
                  Sign in
                </Link>
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
