import { Suspense } from "react";
import AuthForm from "@/components/auth/AuthForm";

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <AuthForm mode="sign-up" />
    </Suspense>
  );
}
