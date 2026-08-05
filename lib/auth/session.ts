import "server-only";

import { cache } from "react";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";

import config from "@payload-config";

export type CurrentUser = {
  id: number;
  email: string;
  name?: string | null;
  role: "admin" | "coach" | "customer";
};

/**
 * Resolves the currently authenticated user from the request headers.
 *
 * This is the server-side source of truth for authentication. It reads the
 * HTTP-only auth cookie automatically (via next/headers) and verifies it
 * against Payload. Client-side state is never trusted for authorization.
 *
 * Memoized per render pass with React.cache to avoid duplicate verification.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const payload = await getPayload({ config });
  const headers = await getHeaders();

  const { user } = await payload.auth({ headers });

  if (!user) {
    return null;
  }

  const role = user.role;

  return {
    id: user.id,
    email: user.email,
    name: typeof user.name === "string" ? user.name : null,
    role: role === "admin" || role === "coach" ? role : "customer",
  };
});
