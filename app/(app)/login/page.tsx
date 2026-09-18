import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/session";
import { LoginForm } from "@/components/auth/login-form";
import { DemoLoginButtons } from "@/components/auth/demo-login-buttons";

export const metadata = {
  title: "Sign In",
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to access your programmes and account.
        </p>

        <div className="mt-8">
          <LoginForm />
        </div>

        {demoMode && (
          <div className="mt-8 rounded-lg border border-border bg-card p-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Demo accounts
            </p>
            <p className="mt-1 mb-3 text-xs text-muted-foreground">
              One-click sign-in with the seeded accounts.
            </p>
            <DemoLoginButtons />
          </div>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
