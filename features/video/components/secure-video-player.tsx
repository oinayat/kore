"use client";

import MuxPlayer from "@mux/mux-player-react";
import { useEffect, useState } from "react";

type SecureVideoPlayerProps = {
  playbackId: string;
  programmeId: number;
  dayId: string;
};

export function SecureVideoPlayer({
  playbackId,
  programmeId,
  dayId,
}: SecureVideoPlayerProps) {
  const [token, setToken] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchPlayback() {
      try {
        const res = await fetch(
          `/api/mux/playback?programmeId=${programmeId}&dayId=${dayId}`,
          { credentials: "include" },
        );

        if (!res.ok) {
          if (!cancelled) setError("Access denied or video not found");
          return;
        }

        const data = await res.json();

        if (!cancelled) {
          setToken(data.token);
        }
      } catch {
        if (!cancelled) setError("Failed to load video");
      }
    }

    fetchPlayback();

    return () => {
      cancelled = true;
    };
  }, [programmeId, dayId]);

  if (error) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg bg-muted">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (token === undefined) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg bg-muted">
        <p className="text-sm text-muted-foreground">Loading player...</p>
      </div>
    );
  }

  return (
    <MuxPlayer
      playbackId={playbackId}
      tokens={{ playback: token }}
      playsInline
    />
  );
}
