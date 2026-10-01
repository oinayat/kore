import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

export const runtime = "nodejs";

/**
 * Leaves draft mode — turns Live Preview / Draft Preview off for this browser.
 * Safe to hit at any time; disabling when it is already off is a no-op.
 */
export async function GET() {
  const draft = await draftMode();
  draft.disable();
  redirect("/");
}
