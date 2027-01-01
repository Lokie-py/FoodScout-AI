"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FormInput } from "@/components/FormInput";
import {
EyeIcon,
EyeOffIcon,
FoodScoutLogo,
InfoIcon,
} from "@/components/Icons";

type LoginRole = "Student / Food Seeker" | "Owner" | "Regional Admin";

type UserRole = "student" | "owner" | "regional_admin";

const ROLE_OPTIONS: { label: LoginRole; value: UserRole }[] = [
{ label: "Student / Food Seeker", value: "student" },
{ label: "Owner", value: "owner" },
{ label: "Regional Admin", value: "regional_admin" },
];

const ROLE_DESTINATIONS: Record<UserRole, string> = {
student: "/discover",
owner: "/owner",
regional_admin: "/admin",
};

export function LoginClient() {
const router = useRouter();

const [role, setRole] = useState<LoginRole>("Student / Food Seeker");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [showForgotInfo, setShowForgotInfo] = useState(false);
const [errors, setErrors] = useState<{
email?: string;
password?: string;
}>({});
const [authError, setAuthError] = useState("");
const [isLoading, setIsLoading] = useState(false);

const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
event.preventDefault();

const nextErrors: { email?: string; password?: string } = {};

if (!email.trim()) {
  nextErrors.email = "Email address is required.";
} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
  nextErrors.email = "Please enter a valid email address.";
}

if (!password) {
  nextErrors.password = "Password is required.";
}

setErrors(nextErrors);
setAuthError("");

if (Object.keys(nextErrors).length > 0) return;

setIsLoading(true);

try {
  const supabase = createClient();

  // Authenticate the user with Supabase.
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    setAuthError(error.message);
    return;
  }

  if (!data.user) {
    setAuthError("Login failed. Please try again.");
    return;
  }

  // Fetch the actual role from the user's database profile.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    setAuthError(
      "Your user profile could not be found. Please contact support."
    );
    return;
  }

  const actualRole = profile.role as UserRole;

  if (!ROLE_DESTINATIONS[actualRole]) {
    await supabase.auth.signOut();
    setAuthError("Your account has an invalid role.");
    return;
  }

  // The selected role is only a check, never the source of permissions.
  const selectedRole = ROLE_OPTIONS.find(
    (item) => item.label === role
  )?.value;

  if (selectedRole !== actualRole) {
    await supabase.auth.signOut();
    setAuthError(
      `This account is registered as ${actualRole.replace(
        "_",
        " "
      )}. Select the correct role and try again.`
    );
    return;
  }

  router.replace(ROLE_DESTINATIONS[actualRole]);
  router.refresh();
} catch {
  setAuthError("Something went wrong. Please try again.");
} finally {
  setIsLoading(false);
}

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
Access food discovery, owner tools, or regional admin features.
</p>
</div>

    <div className="mt-5 flex items-start gap-2 rounded-md border border-sage/30 bg-pale-sage/70 px-3.5 py-2.5 text-xs text-charcoal/85">
      <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
      <span>
        Sign in using the role associated with your registered account.
      </span>
    </div>

    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-charcoal">
          Account Role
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
                  setAuthError("");
                }}
                className={`rounded-md border px-2.5 py-2 text-center text-xs font-medium transition-colors ${
                  active
                    ? "border-forest bg-pale-sage text-forest"
                    : "border-sage/30 bg-cream text-charcoal/80 hover:border-sage"
                }`}
              >
                {item.value === "student"
                  ? "Student"
                  : item.value === "regional_admin"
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
          setAuthError("");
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
          setAuthError("");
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
          Password recovery has not been implemented yet.
        </div>
      )}

      {authError && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
        >
          {authError}
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-md bg-forest px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-charcoal disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Signing in..." : "Login"}
      </button>
    </form>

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