"use client";

import { Suspense, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, ArrowRight, Loader2, Eye, EyeOff } from "lucide-react";

import { signinUser, resendVerificationEmail, ApiError } from "@/lib/api";
import { GuestGuard } from "@/components/auth/guest-guard";
import { useToast } from "@/components/ui/toast-provider";

function SigninForm() {
  const searchParams = useSearchParams();
  const [isVerified, setIsVerified] = useState(
    searchParams.get("verified") === "1",
  );

  const [hasVerificationError, setHasVerificationError] = useState(
    searchParams.get("verificationError") === "1",
  );

  const [isEmailNotVerified, setIsEmailNotVerified] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const router = useRouter();
  const { showSuccess, showError } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({
    email: "",
    password: "",
    form: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isVerified) return;

    const timer = setTimeout(() => {
      setIsVerified(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [isVerified]);

  useEffect(() => {
    if (!hasVerificationError) return;

    const timer = setTimeout(() => {
      setHasVerificationError(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, [hasVerificationError]);

  useEffect(() => {
    if (!errors.form) return;

    const timer = setTimeout(() => {
      setErrors((current) => ({
        ...current,
        form: "",
      }));
    }, 5000);

    return () => clearTimeout(timer);
  }, [errors.form]);

  function validateForm() {
    const nextErrors = {
      email: "",
      password: "",
      form: "",
    };

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address, e.g. you@example.com.";
    }

    if (!password) {
      nextErrors.password = "Please enter your password.";
    } else if (password.length > 128) {
      nextErrors.password = "Password cannot exceed 128 characters.";
    }

    setErrors(nextErrors);

    return !nextErrors.email && !nextErrors.password;
  }

  async function handleSignin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading || !validateForm()) return;

    setIsLoading(true);

    try {
      await signinUser(email.trim(), password);

      showSuccess("Signed in successfully. Welcome back!");
      router.replace("/dashboard");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to sign in. Please try again.";

      setIsEmailNotVerified(
        message.toLowerCase().includes("verify your email"),
      );

      setErrors((current) => ({ ...current, form: message }));
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResendVerification() {
    const normalizedEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrors((current) => ({
        ...current,
        email: "Enter a valid email address first.",
      }));
      return;
    }

    setIsResending(true);

    try {
      await resendVerificationEmail(normalizedEmail);

      showSuccess(
        "If an unverified account exists with this email, a verification link will be sent.",
      );
    } catch {
      showError("Unable to send the verification email. Please try again.");
    } finally {
      setIsResending(false);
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

            <form onSubmit={handleSignin} noValidate className="space-y-5">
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
                  maxLength={254}
                  value={email}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      email: "",
                      form: "",
                    }));
                    setIsEmailNotVerified(false);
                  }}
                  placeholder="you@example.com"
                  className={`h-12 w-full rounded-lg border bg-[#0B0910] px-4 text-sm outline-none transition focus:border-[#7955d9] ${
                    errors.email ? "border-red-500" : "border-white/10"
                  }`}
                />
                {errors.email && (
                  <p id="email-error" className="mt-2 text-xs text-red-400">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm text-[#c5bdcf]"
                >
                  Password
                </label>
                <div
                  className={`flex h-12 items-center rounded-lg border bg-[#0B0910] transition focus-within:border-[#7955d9] ${
                    errors.password ? "border-red-500" : "border-white/10"
                  }`}
                >
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    maxLength={128}
                    value={password}
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setErrors((current) => ({
                        ...current,
                        password: "",
                        form: "",
                      }));
                      setIsEmailNotVerified(false);
                    }}
                    placeholder="Enter your password"
                    className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="mr-3 flex size-8 items-center justify-center text-[#80778F] transition hover:text-white"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="mt-2 text-xs text-red-400">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="-mt-2 flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-[#b49bf5] transition hover:text-white"
                >
                  Forgot password?
                </Link>
              </div>

              {errors.form && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400"
                >
                  {errors.form}
                </p>
              )}

              {isEmailNotVerified && (
                <div className="rounded-lg border border-[#7955d9]/30 bg-[#7955d9]/10 p-3">
                  <p className="text-sm leading-relaxed text-[#c7b5ff]">
                    Your email address is not verified yet.
                  </p>

                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={isResending || isLoading}
                    className="mt-3 flex items-center gap-2 text-sm font-medium text-[#b49bf5] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isResending && (
                      <Loader2 size={14} className="animate-spin" />
                    )}
                    {isResending
                      ? "Sending verification email..."
                      : "Resend verification email"}
                  </button>
                </div>
              )}

              {isVerified && (
                <p
                  role="status"
                  className="rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-3 text-sm leading-relaxed text-green-400"
                >
                  Your email has been verified successfully! You can now sign
                  in.
                </p>
              )}

              {hasVerificationError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-3 text-sm leading-relaxed text-red-400"
                >
                  This verification link is invalid or has expired. Please
                  request a new verification email.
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

// Add this AFTER the SigninForm closing brace
export default function SigninPage() {
  return (
    <Suspense fallback={null}>
      <SigninForm />
    </Suspense>
  );
}
