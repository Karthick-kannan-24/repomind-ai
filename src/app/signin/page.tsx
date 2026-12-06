"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signinUser, ApiError } from "@/lib/api";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { GuestGuard } from "@/components/auth/guest-guard";

export default function SigninPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await signinUser(email, password);
      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <GuestGuard>
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0910] px-5 py-12 text-[#F4F1F8]">
        <div className="pointer-events-none absolute -left-40 -top-40 size-96 rounded-full bg-[#7955D9]/10 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-40 -right-40 size-96 rounded-full bg-[#7955D9]/10 blur-[120px]" />

        <div className="relative w-full max-w-[440px]">
          <Link
            href="/"
            className="mb-10 flex items-center justify-center gap-3"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#7955d9]">
              <Sparkles size={19} />
            </span>
            <span className="text-xl font-semibold">
              RepoMind <span className="text-[#ad96f3]">AI</span>
            </span>
          </Link>

          <section className="rounded-2xl border border-white/[0.08] bg-[#15121B] p-7 shadow-2xl sm:p-9">
            <div className="mb-7">
              <h1 className="text-2xl font-semibold tracking-tight">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-[#9c95a9]">
                Sign in to continue analyzing your repositories.
              </p>
            </div>

            <form onSubmit={handleSignin} className="space-y-5">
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

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm text-[#c5bdcf]"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-lg border border-white/10 bg-[#0B0910] px-4 text-sm outline-none transition focus:border-[#7955d9]"
                />
              </div>

              <div className="-mt-2 flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-[#b49bf5] transition hover:text-white"
                >
                  Forgot password?
                </Link>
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
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#9c95a9]">
              Don't have an account?{" "}
              <Link
                href="/signup"
                className="font-medium text-[#b49bf5] hover:text-white"
              >
                Sign up
              </Link>
            </p>
          </section>

          <p className="mt-6 text-center text-xs text-[#716a7d]">
            AI-powered engineering intelligence for your codebase.
          </p>
        </div>
      </main>
    </GuestGuard>
  );
}
