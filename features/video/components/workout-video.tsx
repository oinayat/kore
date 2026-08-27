"use client";

import dynamic from "next/dynamic";

import { usePlaybackToken } from "@/features/video/hooks/use-playback-token";
import type { VideoStatus } from "@/features/video/lib/types";

// MuxPlayer loads the web component only when mounted (client-only).
const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), {
  ssr: false,
  loading: () => <PlayerSkeleton />,
});

type WorkoutVideoProps = {
  programmeId: number;
  dayId: string;
  status: VideoStatus;
  playbackId?: string | null;
};

/** Lightweight loading placeholder while MuxPlayer hydrates. */
function PlayerSkeleton() {
  return (
    <div className="aspect-video w-full animate-pulse rounded-lg bg-muted" />
  );
}

/** Shown when the video is not yet available or failed to process. */
function VideoPlaceholder({ status }: { status: VideoStatus }) {
  const label =
    status === "uploading"
      ? "Uploading…"
      : status === "errored"
        ? "This video failed to process and is unavailable."
        : "No video available yet.";

  return (
    <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-border bg-muted/40 px-6 text-center">
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

/**
 * Public-facing workout video player.
 *
 * Handles all video statuses — showing appropriate placeholders for
 * non-ready states and requesting a signed playback token for ready videos.
 * All access-checking and token-fetching logic lives in usePlaybackToken.
 */
export default function WorkoutVideo({
  programmeId,
  dayId,
  status,
  playbackId,
}: WorkoutVideoProps) {
  const tokenState = usePlaybackToken(programmeId, dayId, playbackId, {
    skip: status !== "ready" || !playbackId,
  });

  if (status !== "ready" || !playbackId) {
    return <VideoPlaceholder status={status} />;
  }

  if (tokenState.status === "unauthorized") {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-border bg-muted/40 px-6 text-center">
        <p className="text-sm text-muted-foreground">
          You don&apos;t currently have access to this video.
        </p>
      </div>
    );
  }

  if (tokenState.status === "error") {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-border bg-muted/40 px-6 text-center">
        <p className="text-sm text-muted-foreground">{tokenState.error}</p>
      </div>
    );
  }

  // Show skeleton while token is loading — matches the dynamic import skeleton.
  if (tokenState.status === "loading" || tokenState.status === "idle") {
    return <PlayerSkeleton />;
  }

  // After exhausting unauthorized, error, loading, and idle, the only
  // remaining states are "ready" and "not-ready". "not-ready" here means
  // the server returned 404 despite the client seeing status === "ready" —
  // a transient consistency gap while the webhook catches up. Show the
  // skeleton rather than an error so the UX stays clean.
  if (tokenState.status !== "ready") {
    return <PlayerSkeleton />;
  }

  return (
    <MuxPlayer
      playbackId={playbackId}
      tokens={{ playback: tokenState.token }}
      accent-color="#7c2d12"
      className="aspect-video w-full overflow-hidden rounded-lg"
      playsInline
    />
  );
}
