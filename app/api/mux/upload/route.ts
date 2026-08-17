import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/session";
import { createVideoUpload } from "@/features/video/lib/upload";

export const runtime = "nodejs";

const uploadBodySchema = z.object({
  programmeId: z.number().int().positive(),
  dayId: z.string().min(1),
});

/**
 * POST /api/mux/upload
 *
 * Creates a Mux Direct Upload for a workout's video (Point 9 of the video
 * plan). Only admins/coaches may create uploads; the server decides the
 * signed/public playback policy from the workout's `isPreview` so it cannot
 * be spoofed by the client. The browser then uploads the video bytes directly
 * to the returned signed Mux URL (Point 10) — Payload never handles the file.
 */
export async function POST(request: Request) {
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
    const result = await createVideoUpload(input, { siteUrl });
    return NextResponse.json({ url: result.url, uploadId: result.uploadId });
  } catch (error) {
    console.error("[mux-upload] Failed to create Direct Upload:", error);
    return NextResponse.json(
      { error: "Failed to start upload" },
      { status: 500 },
    );
  }
}
