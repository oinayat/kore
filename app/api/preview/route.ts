import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

import { isSafePreviewPath } from "@/features/pages/lib/preview";
import { getCurrentUser } from "@/lib/auth/session";

export const runtime = "nodejs";

/**
 * Draft Preview / Live Preview entry point.
 *
 * This route is the ONLY place Next.js draft mode is ever enabled, and it is
 * the security boundary for reading drafts. It mirrors the flow Payload
 * documents for Draft Preview: verify a shared preview secret, then
 * authenticate the user, then enable draft mode, then redirect to the real
 * page.
 *
 * Public traffic never reaches it with a valid grant, and the pages themselves
 * (`features/pages/components/cms-page.tsx`) additionally require
 * `draftMode().isEnabled` AND a staff role before reading any draft — so a
 * leaked bypass cookie alone cannot expose unpublished content.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");
  const previewSecret = searchParams.get("previewSecret");

  const draft = await draftMode();

  // Fail closed: an unset PREVIEW_SECRET disables the route entirely.
  if (
    !process.env.PREVIEW_SECRET ||
    previewSecret !== process.env.PREVIEW_SECRET
  ) {
    draft.disable();
    return new Response("You are not allowed to preview this page", {
      status: 403,
    });
  }

  if (!path) {
    draft.disable();
    return new Response("Insufficient search params", { status: 404 });
  }

  if (!isSafePreviewPath(path)) {
    draft.disable();
    return new Response(
      "This endpoint can only be used for relative previews",
      {
        status: 400,
      },
    );
  }

  const user = await getCurrentUser();
  const isStaff = user?.role === "admin" || user?.role === "coach";

  if (!isStaff) {
    draft.disable();
    return new Response("You are not allowed to preview this page", {
      status: 403,
    });
  }

  draft.enable();
  redirect(path);
}
