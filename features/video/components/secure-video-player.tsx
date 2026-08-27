"use client";

import MuxPlayer from "@mux/mux-player-react";

import { usePlaybackToken } from "@/features/video/hooks/use-playback-token";

type SecureVideoPlayerProps = {
  playbackId: string;
  programmeId: number;
  dayId: string;
};

/**
 * Admin-facing secure video player.
 *
 * Always receives an already-ready playbackId (VideoField only renders this
 * when status === "ready"). Purely presentational — all token-fetching and
 * access-checking logic lives in usePlaybackToken.
 */
export function SecureVideoPlayer({
  playbackId,
  programmeId,
  dayId,
}: SecureVideoPlayerProps) {
  const state = usePlaybackToken(programmeId, dayId, playbackId);

  if (state.status === "loading" || state.status === "idle") {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg bg-muted">
        <p className="text-sm text-muted-foreground">Loading player...</p>
      </div>
    );
  }

  if (state.status === "unauthorized") {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg bg-muted">
        <p className="text-sm text-destructive">
          You don&apos;t have access to this video.
        </p>
      </div>
    );
  }

  if (state.status === "not-ready") {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg bg-muted">
        <p className="text-sm text-muted-foreground">Video is not ready yet.</p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg bg-muted">
        <p className="text-sm text-destructive">{state.error}</p>
      </div>
    );
  }

  return (
    <MuxPlayer
      playbackId={playbackId}
      tokens={{ playback: state.token }}
      playsInline
    />
  );
}
