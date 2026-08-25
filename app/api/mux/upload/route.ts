import { NextResponse } from "next/server";
import { z } from "zod";

import { createVideoUpload } from "@/features/video/lib/upload";
import { getCurrentUser } from "@/lib/auth/session";

export const runtime = "nodejs";

const uploadBodySchema = z.object({
  programmeId: z.number().int().positive(),
  dayId: z.string().min(1),
});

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

    return NextResponse.json({
      url: result.url,
      uploadId: result.uploadId,
      document: result.document,
    });
  } catch (error) {
    console.error("[mux-upload] Failed to create Direct Upload:", error);

    return NextResponse.json(
      { error: "Failed to start upload" },
      { status: 500 },
    );
  }
}
