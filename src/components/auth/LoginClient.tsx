"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { FormInput } from "@/components/FormInput";
import {
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  FoodScoutLogo,
  InfoIcon,
} from "@/components/Icons";

type LoginRole = "Student / Food Seeker" | "Owner" | "Regional Admin";

const ROLE_OPTIONS: { label: LoginRole; destination: string }[] = [
  { label: "Student / Food Seeker", destination: "/discover" },
  { label: "Owner", destination: "/owner" },
  { label: "Regional Admin", destination: "/admin" },
];

export function LoginClient() {
  const [role, setRole] = useState<LoginRole>("Student / Food Seeker");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [submitted, setSubmitted] = useState(false);

  const selectedDestination =
    ROLE_OPTIONS.find((item) => item.label === role)?.destination ?? "/discover";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);
    setSubmitted(Object.keys(nextErrors).length === 0);
  };

  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-lg border border-sage/25 bg-surface p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <FoodScoutLogo className="h-10 w-10" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-charcoal">
            Sign in to FoodScout-AI
          </h1>
          <p className="mt-1.5 text-sm text-charcoal/70">
            Access food discovery, owner tools, or regional admin previews.
          </p>
        </div>

        {/* Demo notice */}
        <div className="mt-5 flex items-start gap-2 rounded-md border border-sage/30 bg-pale-sage/70 px-3.5 py-2.5 text-xs text-charcoal/85">
          <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
          <span>
            Frontend preview only — authentication is not connected yet.
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {/* Role selector */}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-charcoal">
              Preview Role
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {ROLE_OPTIONS.map((item) => {
                const active = role === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setRole(item.label);
                      setSubmitted(false);
                    }}
                    className={`rounded-md border px-2.5 py-2 text-center text-xs font-medium transition-colors ${
                      active
                        ? "border-forest bg-pale-sage text-forest"
                        : "border-sage/30 bg-cream text-charcoal/80 hover:border-sage"
                    }`}
                  >
                    {item.label === "Student / Food Seeker"
                      ? "Student"
                      : item.label === "Regional Admin"
                        ? "Admin"
                        : "Owner"}
                  </button>
                );
              })}
            </div>
          </div>

          <FormInput
            id="login-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(value) => {
              setEmail(value);
              setSubmitted(false);
            }}
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email}
            required
          />

          <FormInput
            id="login-password"
            label="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(value) => {
              setPassword(value);
              setSubmitted(false);
            }}
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password}
            required
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="rounded p-1.5 text-charcoal/60 transition-colors hover:bg-pale-sage hover:text-charcoal"
              >
                {showPassword ? (
                  <EyeOffIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
            }
          />

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setShowForgotInfo((prev) => !prev)}
              className="text-xs font-medium text-forest hover:text-charcoal hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {showForgotInfo && (
            <div className="rounded-md border border-sage/25 bg-cream px-3.5 py-2.5 text-xs text-charcoal/80">
              Password reset will be available once backend authentication is
              configured.
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Login
          </button>
        </form>

        {submitted && (
          <div className="mt-5 rounded-md border border-forest/30 bg-pale-sage p-4 text-sm text-charcoal">
            <div className="flex items-start gap-2">
              <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div className="space-y-2">
                <p className="font-medium text-forest">
                  Form validated (no actual login performed)
                </p>
                <p className="text-xs leading-relaxed text-charcoal/80">
                  Real authentication is not enabled yet. You can preview the{" "}
                  <strong>{role}</strong> interface directly below:
                </p>
                <Link
                  href={selectedDestination}
                  className="inline-flex rounded-md bg-forest px-3.5 py-1.5 text-xs font-medium text-surface transition-colors hover:bg-charcoal"
                >
                  Open {role} Preview
                </Link>
              </div>
            </div>
          </div>
        )}

        <p className="mt-6 border-t border-sage/15 pt-5 text-center text-sm text-charcoal/75">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-medium text-forest hover:text-charcoal hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
