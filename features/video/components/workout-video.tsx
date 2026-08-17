"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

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

/** Placeholder shown before a video is ready (or after an error). */
function VideoPlaceholder({ status }: { status: VideoStatus }) {
  const label =
    status === "uploading"
      ? "Uploading…"
      : status === "processing"
        ? "Processing video…"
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
 * Renders a workout's video (Point 13 — a clean application-level interface).
 *
 * The rest of the application only ever deals with `workout.video`: this
 * component hides Mux entirely. When the video is ready it requests a
 * playback token (entitlement is enforced server-side) and renders the player;
 * otherwise it shows the appropriate pending/error state.
 */
export default function WorkoutVideo({
  programmeId,
  dayId,
  status,
  playbackId,
}: WorkoutVideoProps) {
  const [token, setToken] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (status !== "ready" || !playbackId) {
      return;
    }

    let cancelled = false;

    const params = new URLSearchParams({
      programmeId: String(programmeId),
      dayId,
    });

    fetch(`/api/mux/playback?${params.toString()}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`playback request failed (${res.status})`);
        }
        return res.json() as Promise<{ token: string | null }>;
      })
      .then((data) => {
        if (!cancelled) {
          setToken(data.token);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [programmeId, dayId, status, playbackId]);

  if (status !== "ready" || !playbackId) {
    return <VideoPlaceholder status={status} />;
  }

  if (failed) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-border bg-muted/40 px-6 text-center">
        <p className="text-sm text-muted-foreground">
          You don&apos;t currently have access to this video.
        </p>
      </div>
    );
  }

  // Public previews need no token. Purchased videos require a signed token
  // which the server has already validated entitlement for.
  return (
    <MuxPlayer
      playbackId={playbackId}
      tokens={token ? { playback: token } : undefined}
      accent-color="#7c2d12"
      className="aspect-video w-full overflow-hidden rounded-lg"
    />
  );
}
