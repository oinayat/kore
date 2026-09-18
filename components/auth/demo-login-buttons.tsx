"use client";

import { startTransition, useActionState } from "react";

import { Button } from "@/components/ui/button";
import { loginAction, type ActionState } from "@/lib/auth/actions";

/**
 * Demo-mode quick login. One-click sign-in for the seeded accounts (shared
 * seed password). Rendered only when NEXT_PUBLIC_DEMO_MODE is "true".
 */
const DEMO_PASSWORD = "Password123!";

const DEMO_ACCOUNTS = [
  {
    role: "Admin",
    email: "admin@kore.demo",
    hint: "Full CMS access",
  },
  {
    role: "Coach",
    email: "coach@kore.demo",
    hint: "Content management",
  },
  {
    role: "Customer",
    email: "sam@kore.demo",
    hint: "Member with purchases & progress",
  },
] as const;

const initialState: ActionState = {};

export function DemoLoginButtons() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  const loginAs = (email: string) => {
    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", DEMO_PASSWORD);

    startTransition(() => {
      formAction(formData);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {DEMO_ACCOUNTS.map((account) => (
        <Button
          key={account.email}
          variant="outline"
          disabled={pending}
          onClick={() => loginAs(account.email)}
          className="h-auto justify-between gap-3 py-2.5"
        >
          <span className="flex flex-col items-start gap-0.5">
            <span className="text-sm font-medium">
              Log in as {account.role}
            </span>
            <span className="text-xs font-normal text-muted-foreground">
              {account.hint}
            </span>
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {account.email}
          </span>
        </Button>
      ))}

      {state.message && !pending && (
        <p role="alert" className="text-xs text-destructive">
          {state.message}
        </p>
      )}
    </div>
  );
}
