import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { resolvePlayback } from "@/features/video/lib/playback";

export const runtime = "nodejs";

/**
 * GET /api/mux/playback?programmeId={id}&dayId={dayId}
 *
 * Mints the delivery token for a workout's video after an entitlement check
 * (docs/video-streaming.md — "Kore decides who can watch, Mux delivers").
 *
 *  - Public previews return the playback id with no token.
 *  - Purchased videos require an authenticated, entitled user and return a
 *    short-lived signed token scoped to the single asset.
 *
 * Access is decided entirely server-side; the client never supplies a token.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const programmeId = Number(searchParams.get("programmeId"));
  const dayId = searchParams.get("dayId");

  if (!Number.isInteger(programmeId) || programmeId <= 0 || !dayId) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }

  const user = await getCurrentUser();
  const result = await resolvePlayback(programmeId, dayId, user);

  if (!result.ok) {
    if (result.reason === "unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    playbackId: result.playbackId,
    token: result.token,
  });
}
