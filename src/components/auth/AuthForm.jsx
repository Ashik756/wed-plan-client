"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Circle, Eye, EyeOff, Heart, Loader2, Lock, Mail, Store, Upload, User } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch, uploadImage } from "@/lib/api";
import { getDashboardPath } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import UserAvatar from "@/components/shared/UserAvatar";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2a7 7 0 0 1-6.6-4.8H1.4v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.4 14.5a7.2 7.2 0 0 1 0-4.6V6.8H1.4a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.7 1.8l3.5-3.5A11.7 11.7 0 0 0 12 0 12 12 0 0 0 1.4 6.8l4 3.1A7 7 0 0 1 12 4.8z" />
    </svg>
  );
}

function RequirementItem({ met, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${met ? "text-[#2c6a4a]" : "text-muted-foreground"}`}>
      {met ? <Check className="size-3.5" /> : <Circle className="size-3" />}
      {children}
    </span>
  );
}

export default function AuthForm({ mode }) {
  const isSignUp = mode === "sign-up";
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const safeNext = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : null;

  const fileInputRef = useRef(null);
  const [role, setRole] = useState("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const passwordLongEnough = password.length >= 6;
  const passwordHasUpper = /[A-Z]/.test(password);
  const passwordHasLower = /[a-z]/.test(password);

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please choose a JPG or PNG image");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Profile photo must be 2MB or smaller");
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const resolveDestination = async (fallbackRole) => {
    if (safeNext) return safeNext;
    return getDashboardPath(fallbackRole || "customer");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || googleLoading) return;

    if (!isSignUp) {
      setLoading(true);
      try {
        const result = await authClient.signIn.email({
          email,
          password,
          rememberMe,
        });
        if (result.error) {
          toast.error(result.error.message || "Sign in failed");
          return;
        }

        let profile = result.data?.user;
        try {
          const me = await apiFetch("/api/auth/me");
          profile = me.user;
        } catch {
          // Fall back to the sign-in response user if profile lookup fails.
        }
        if (profile?.isBlocked) {
          await authClient.signOut();
          toast.error("Your account has been blocked. Please contact support.");
          return;
        }
        toast.success("Welcome back!");
        router.push(await resolveDestination(profile?.role));
        router.refresh();
      } catch (error) {
        toast.error(error.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!agreed) {
      toast.error("Please accept the Terms of Service and Privacy Policy to continue");
      return;
    }
    if (!passwordLongEnough || !passwordHasUpper || !passwordHasLower) {
      toast.error("Password must be at least 6 characters with uppercase and lowercase letters");
      return;
    }

    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
        role,
      });
      if (result.error) {
        toast.error(result.error.message || "Sign up failed");
        return;
      }
      if (photo) {
        try {
          const imageUrl = await uploadImage(photo, { maxMB: 2 });
          await authClient.updateUser({ image: imageUrl });
        } catch {
          // Account creation still succeeded even if the optional photo failed to attach.
        }
      }
      toast.success("Account created successfully");
      router.push(await resolveDestination(role));
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: safeNext || "/dashboard",
      });
      if (result?.error) {
        toast.error(result.error.message || "Google authentication failed");
        setGoogleLoading(false);
      }
    } catch (error) {
      toast.error(error.message || "Google authentication failed");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-foreground">
          {isSignUp ? "Create Your Account" : "Welcome Back"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isSignUp
            ? "Choose your account type to get started on WedPlan."
            : "Sign in to your WedPlan couple, vendor, or administrator account."}
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-10 w-full gap-2"
        onClick={handleGoogle}
        disabled={loading || googleLoading}
      >
        {googleLoading ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
        {isSignUp ? "Sign up with Google" : "Continue with Google"}
      </Button>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {isSignUp ? "or register with email" : "or sign in with email"}
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {isSignUp && (
          <>
            <div className="space-y-2">
              <Label>I am joining as</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  aria-pressed={role === "customer"}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    role === "customer"
                      ? "border-primary bg-[#fff5f6] ring-1 ring-primary/15"
                      : "border-input hover:bg-muted/50"
                  }`}
                >
                  <Heart className="mt-0.5 size-4 text-primary" />
                  <span>
                    <span className="block text-sm font-semibold">Customer</span>
                    <span className="text-xs text-muted-foreground">Planning a wedding</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("vendor")}
                  aria-pressed={role === "vendor"}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    role === "vendor"
                      ? "border-primary bg-[#fff5f6] ring-1 ring-primary/15"
                      : "border-input hover:bg-muted/50"
                  }`}
                >
                  <Store className="mt-0.5 size-4 text-primary" />
                  <span>
                    <span className="block text-sm font-semibold">Vendor</span>
                    <span className="text-xs text-muted-foreground">Offering services</span>
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-3">
              <UserAvatar name={name || "New User"} image={photoPreview || null} className="size-11" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  Profile Photo <span className="font-normal text-muted-foreground">(Optional)</span>
                </p>
                <p className="text-xs text-muted-foreground">JPG or PNG up to 2MB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePhotoChange}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-3.5" /> {photo ? "Change" : "Upload"}
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Elena Vance"
                    required
                    minLength={2}
                    autoComplete="name"
                    className="h-10 pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="elena@example.com"
                    required
                    autoComplete="email"
                    className="h-10 pl-9"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {!isSignUp && (
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="h-10 pl-9"
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isSignUp ? "Create a strong password" : "Enter your password"}
              required
              minLength={6}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              className="h-10 px-9"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {isSignUp && (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
              <RequirementItem met={passwordLongEnough}>6+ characters</RequirementItem>
              <RequirementItem met={passwordHasUpper}>One uppercase letter</RequirementItem>
              <RequirementItem met={passwordHasLower}>One lowercase letter</RequirementItem>
            </div>
          )}
        </div>

        {isSignUp ? (
          <label className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-0.5 size-4 accent-[#722f45]"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-medium text-primary hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-medium text-primary hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        ) : (
          <label className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="size-4 accent-[#722f45]"
            />
            Remember me for 30 days
          </label>
        )}

        <Button
          type="submit"
          className="h-10 w-full"
          disabled={loading || googleLoading}
        >
          {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          {isSignUp ? "Create Account" : "Sign In"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {isSignUp ? "Already have an account?" : "New to WedPlan?"}{" "}
        <Link
          href={isSignUp ? "/sign-in" : "/sign-up"}
          className="font-semibold text-primary hover:underline"
        >
          {isSignUp ? "Sign In" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
