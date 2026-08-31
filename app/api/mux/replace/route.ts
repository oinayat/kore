import { NextResponse } from "next/server";
import { z } from "zod";

import { replaceVideoUpload } from "@/features/video/lib/replace";
import { getCurrentUser } from "@/lib/auth/session";

export const runtime = "nodejs";

const replaceBodySchema = z.object({
  programmeId: z.number().int().positive(),
  dayId: z.string().min(1),
});

/**
 * POST /api/mux/replace
 *
 * Replaces an existing workout video:
 *   1. Deletes the old Mux asset (and cancels the old upload if still pending).
 *   2. Creates a new Mux Direct Upload.
 *   3. Resets the stored video state in Payload to a clean uploading state.
 *
 * The existing webhook handler takes over from there — it is already
 * idempotent for new asset IDs so no changes are needed there.
 *
 * Auth: admin or coach only (same guard as POST /api/mux/upload).
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user || (user.role !== "admin" && user.role !== "coach")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let input;

  try {
    input = replaceBodySchema.parse(await request.json());
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  try {
    const result = await replaceVideoUpload(input, { siteUrl });

    return NextResponse.json({
      url: result.url,
      uploadId: result.uploadId,
    });
  } catch (error) {
    console.error("[mux-replace] Failed to replace video:", error);

    return NextResponse.json(
      { error: "Failed to replace video" },
      { status: 500 },
    );
  }
}
