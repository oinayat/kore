export type PlaybackTokenResult =
  | { ok: true; playbackId: string; token: string }
  | { ok: false; status: number; error: string };

/**
 * Browser-safe client for requesting a signed Mux playback token.
 *
 * Mirrors the shape of `features/billing/client.ts` — a thin, typed wrapper
 * around the playback API route, kept separate from the React state that
 * consumes it so it can be called, mocked, and tested independently of any
 * component.
 */
export async function fetchPlaybackToken(
  programmeId: number,
  dayId: string,
  signal?: AbortSignal,
): Promise<PlaybackTokenResult> {
  const params = new URLSearchParams({
    programmeId: String(programmeId),
    dayId,
  });

  const res = await fetch(`/api/mux/playback?${params.toString()}`, {
    credentials: "include",
    signal,
  });

  if (!res.ok) {
    let error = "Request failed";

    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) error = body.error;
    } catch {
      // Response body wasn't JSON — keep the generic message.
    }

    return { ok: false, status: res.status, error };
  }

  const data = (await res.json()) as { playbackId: string; token: string };
  return { ok: true, playbackId: data.playbackId, token: data.token };
}
