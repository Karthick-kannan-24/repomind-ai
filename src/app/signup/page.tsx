"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Loader2, Eye, EyeOff } from "lucide-react";

import { signupUser, ApiError } from "@/lib/api";
import { GuestGuard } from "@/components/auth/guest-guard";
import { useToast } from "@/components/ui/toast-provider";

export default function SignupPage() {
  const { showError } = useToast();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    form: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [successMessage]);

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
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      form: "",
    };

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim();

    if (!normalizedUsername) {
      nextErrors.username = "Please enter a username.";
    } else if (normalizedUsername.length < 3) {
      nextErrors.username = "Username must contain at least 3 characters.";
    } else if (normalizedUsername.length > 30) {
      nextErrors.username = "Username cannot exceed 30 characters.";
    } else if (!/^[a-zA-Z0-9_]+$/.test(normalizedUsername)) {
      nextErrors.username =
        "Only letters (A–Z), numbers (0–9), and underscores (_) are allowed. Spaces and special characters are not allowed.";
    }

    if (!normalizedEmail) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address, e.g. you@example.com.";
    } else if (normalizedEmail.length > 254) {
      nextErrors.email = "Email address is too long.";
    }

    if (!password) {
      nextErrors.password = "Please create a password.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must contain at least 8 characters.";
    } else if (password.length > 128) {
      nextErrors.password = "Password cannot exceed 128 characters.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword =
        "Passwords do not match. Please enter the same password.";
    }

    setErrors(nextErrors);

    return !Object.values(nextErrors).some(Boolean);
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading || !validateForm()) return;

    setIsLoading(true);

    try {
      await signupUser(username.trim(), email.trim(), password);

      // Clear all signup fields.
      setUsername("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      setShowPassword(false);
      setShowConfirmPassword(false);

      setErrors({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        form: "",
      });

      setSuccessMessage(
        "Your account has been created! Please check your email and click the verification link before signing in.",
      );
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to create your account. Please try again.";

      setErrors((current) => ({ ...current, form: message }));
      showError(message);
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
                Create your account
              </h1>
              <p className="mt-2 text-sm text-[#9c95a9]">
                Start understanding your codebase with AI.
              </p>
            </div>

            <form onSubmit={handleSignup} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-sm text-[#c5bdcf]"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  maxLength={30}
                  value={username}
                  aria-invalid={!!errors.username}
                  aria-describedby="username-help"
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      username: "",
                      form: "",
                    }));
                    setSuccessMessage("");
                  }}
                  placeholder="e.g. karthick_dev"
                  className={`h-12 w-full rounded-lg border bg-[#0B0910] px-4 text-sm outline-none transition focus:border-[#7955d9] ${
                    errors.username ? "border-red-500" : "border-white/10"
                  }`}
                />
                <p
                  id="username-help"
                  className={`mt-2 text-xs ${
                    errors.username ? "text-red-400" : "text-[#8F879F]"
                  }`}
                >
                  {errors.username ||
                    "3–30 characters. Letters, numbers, and underscores only. No spaces."}
                </p>
              </div>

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
                    setSuccessMessage("");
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
                    autoComplete="new-password"
                    maxLength={128}
                    value={password}
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? "password-error" : "password-help"
                    }
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setErrors((current) => ({
                        ...current,
                        password: "",
                        confirmPassword: "",
                        form: "",
                      }));
                      setSuccessMessage("");
                    }}
                    placeholder="At least 8 characters"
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
                {errors.password ? (
                  <p id="password-error" className="mt-2 text-xs text-red-400">
                    {errors.password}
                  </p>
                ) : (
                  <p id="password-help" className="mt-2 text-xs text-[#716a7d]">
                    Use at least 8 characters.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm text-[#c5bdcf]"
                >
                  Confirm password
                </label>
                <div
                  className={`flex h-12 items-center rounded-lg border bg-[#0B0910] transition focus-within:border-[#7955d9] ${
                    errors.confirmPassword
                      ? "border-red-500"
                      : "border-white/10"
                  }`}
                >
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    maxLength={128}
                    value={confirmPassword}
                    aria-invalid={!!errors.confirmPassword}
                    aria-describedby={
                      errors.confirmPassword
                        ? "confirm-password-error"
                        : undefined
                    }
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setErrors((current) => ({
                        ...current,
                        confirmPassword: "",
                        form: "",
                      }));
                      setSuccessMessage("");
                    }}
                    placeholder="Re-enter your password"
                    className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="mr-3 flex size-8 items-center justify-center text-[#80778F] transition hover:text-white"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p
                    id="confirm-password-error"
                    className="mt-2 text-xs text-red-400"
                  >
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {errors.form && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400"
                >
                  {errors.form}
                </p>
              )}

              {successMessage && (
                <p
                  role="status"
                  className="rounded-lg border border-[#7955d9]/30 bg-[#7955d9]/10 px-3 py-3 text-sm leading-relaxed text-[#c7b5ff]"
                >
                  {successMessage}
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
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#9c95a9]">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-medium text-[#b49bf5] hover:text-white"
              >
                Sign in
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
