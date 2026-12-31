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

type AccountType = "Student" | "Owner";

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  establishmentName?: string;
}

export function SignupClient() {
  const [accountType, setAccountType] = useState<AccountType>("Student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [establishmentName, setEstablishmentName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (accountType === "Owner" && !establishmentName.trim()) {
      nextErrors.establishmentName = "Establishment name is required for owners.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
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
            Create Your Account
          </h1>
          <p className="mt-1.5 text-sm text-charcoal/70">
            Join FoodScout-AI as a student or a food establishment owner.
          </p>
        </div>

        {/* Demo notice */}
        <div className="mt-5 flex items-start gap-2 rounded-md border border-sage/30 bg-pale-sage/70 px-3.5 py-2.5 text-xs text-charcoal/85">
          <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
          <span>
            Frontend preview only — account registration is not connected to a
            backend yet.
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {/* Account type */}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-charcoal">
              Account Type<span className="ml-0.5 text-forest">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(["Student", "Owner"] as const).map((type) => {
                const active = accountType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setAccountType(type);
                      setErrors((prev) => ({
                        ...prev,
                        establishmentName: undefined,
                      }));
                      setSubmitted(false);
                    }}
                    className={`rounded-md border px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "border-forest bg-forest text-surface"
                        : "border-sage/30 bg-cream text-charcoal hover:border-sage hover:bg-pale-sage"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-charcoal/60">
              Regional admin accounts are created internally through the admin
              system, not public registration.
            </p>
          </div>

          <FormInput
            id="signup-name"
            label="Full Name"
            value={fullName}
            onChange={(value) => {
              setFullName(value);
              setSubmitted(false);
            }}
            placeholder="e.g., Aarav Sharma"
            autoComplete="name"
            error={errors.fullName}
            required
          />

          <FormInput
            id="signup-email"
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

          {accountType === "Owner" && (
            <FormInput
              id="signup-establishment"
              label="Establishment Name"
              value={establishmentName}
              onChange={(value) => {
                setEstablishmentName(value);
                setSubmitted(false);
              }}
              placeholder="e.g., Annapurna Home Mess"
              error={errors.establishmentName}
              helperText="Your mess, hotel, or canteen name for listing verification."
              required
            />
          )}

          <FormInput
            id="signup-password"
            label="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(value) => {
              setPassword(value);
              setSubmitted(false);
            }}
            placeholder="At least 6 characters"
            autoComplete="new-password"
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

          <FormInput
            id="signup-confirm-password"
            label="Confirm Password"
            type={showConfirmPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              setSubmitted(false);
            }}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            error={errors.confirmPassword}
            required
            rightSlot={
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="rounded p-1.5 text-charcoal/60 transition-colors hover:bg-pale-sage hover:text-charcoal"
              >
                {showConfirmPassword ? (
                  <EyeOffIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
            }
          />

          <button
            type="submit"
            className="w-full rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Create {accountType} Account
          </button>
        </form>

        {submitted && (
          <div className="mt-5 rounded-md border border-forest/30 bg-pale-sage p-4 text-sm text-charcoal">
            <div className="flex items-start gap-2">
              <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div className="space-y-2">
                <p className="font-medium text-forest">
                  Registration validated (no account created)
                </p>
                <p className="text-xs leading-relaxed text-charcoal/80">
                  Backend account creation is not enabled in this phase. Preview
                  the {accountType.toLowerCase()} interface below:
                </p>
                <Link
                  href={accountType === "Owner" ? "/owner" : "/discover"}
                  className="inline-flex rounded-md bg-forest px-3.5 py-1.5 text-xs font-medium text-surface transition-colors hover:bg-charcoal"
                >
                  Open {accountType} Preview
                </Link>
              </div>
            </div>
          </div>
        )}

        <p className="mt-6 border-t border-sage/15 pt-5 text-center text-sm text-charcoal/75">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-forest hover:text-charcoal hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}
