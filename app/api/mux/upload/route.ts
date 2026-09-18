import { NextResponse } from "next/server";
import { z } from "zod";

import { startVideoUpload } from "@/features/video/lib/upload";
import { getCurrentUser } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/demo/flag";

export const runtime = "nodejs";

const uploadBodySchema = z.object({
  programmeId: z.number().int().positive(),
  dayId: z.string().min(1),
});

/**
 * POST /api/mux/upload
 *
 * Starts (or restarts, for a replace) a Mux Direct Upload for a day's
 * workout video. See features/video/lib/upload.ts — there is a single
 * server-side code path for both first upload and replace.
 */
export async function POST(request: Request) {
  // Demo mode: content must stay untouched, and the demo Mux token is
  // disabled anyway. Guarded server-side (authoritative), independent of any
  // edge/proxy layer.
  if (isDemoMode()) {
    return NextResponse.json(
      { error: "Demo mode: video uploads are disabled." },
      { status: 403 },
    );
  }

  const user = await getCurrentUser();

  if (!user || (user.role !== "admin" && user.role !== "coach")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let input;

  try {
    input = uploadBodySchema.parse(await request.json());
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  try {
    const result = await startVideoUpload(input, { siteUrl });

    return NextResponse.json({
      url: result.url,
      uploadId: result.uploadId,
    });
  } catch (error) {
    console.error("[mux-upload] Failed to start upload:", error);

    return NextResponse.json(
      { error: "Failed to start upload" },
      { status: 500 },
    );
  }
}
