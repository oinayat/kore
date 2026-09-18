"use server";

import config from "@payload-config";
import { login, logout } from "@payloadcms/next/auth";
import { redirect } from "next/navigation";
import { getPayload } from "payload";

import { loginSchema, signupSchema } from "@/lib/auth/schemas";
import { mutation } from "@/lib/demo/action";
import { z } from "zod";

export type ActionState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
};

/**
 * Authenticates an existing user and sets the Payload HTTP-only session cookie.
 */

export async function loginAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      errors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await login({
      collection: "users",
      config,
      email: parsed.data.email,
      password: parsed.data.password,
    });
  } catch {
    return {
      message: "Invalid email or password.",
    };
  }

  redirect("/dashboard");
}

/**
 * Creates a new customer account and signs the user in.
 *
 * The role is always "customer" and is set server-side — it is never
 * accepted from client input.
 *
 * The account-creation core runs through the `mutation()` demo chokepoint:
 * in demo mode it returns a friendly "not saved" result instead of creating
 * anything.
 */
export async function signupAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      errors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const result = await mutation("sign-up", async () => {
    const payload = await getPayload({ config });

    await payload.create({
      collection: "users",
      // Role is hardcoded server-side and never accepted from client input.
      // overrideAccess bypasses the admin-only role create restriction so that
      // public signups can provision a standard customer account.
      overrideAccess: true,
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        role: "customer",
      },
    });

    await login({
      collection: "users",
      config,
      email: parsed.data.email,
      password: parsed.data.password,
    });
  })();

  if (!result.ok) {
    return {
      message: result.demo
        ? `${result.error} Use one of the seeded demo accounts on the login page.`
        : "We could not create your account. The email may already be in use.",
    };
  }

  redirect("/dashboard");
}

/**
 * Clears the Payload authentication session and returns to the homepage.
 */
export async function logoutAction() {
  await logout({ config });
  redirect("/");
}
