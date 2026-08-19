"use client";

import MuxPlayer from "@mux/mux-player-react";
import MuxUploader from "@mux/mux-uploader-react";
import { useDocumentInfo, useField, useForm } from "@payloadcms/ui";
import type { GroupFieldClientComponent } from "payload";
import { useEffect, useState } from "react";

type VideoValue = {
  uploadId?: string | null;
  assetId?: string | null;
  playbackId?: string | null;
  status?: "none" | "uploading" | "processing" | "ready" | "errored" | null;
};

/**
 * Coach-facing Video field (Point 8).
 *
 * Replaces the raw Mux fields the coach never needs to see with a simple
 * experience: Upload → Uploading… → Processing video… → ✓ Video ready, plus
 * [Preview video] and [Replace video]. No Mux terminology is exposed.
 *
 * The video bytes upload directly from the browser to Mux (Point 10); the
 * server created the Direct Upload and attached the app metadata, and the
 * webhook drives the `processing`/`ready` states (Point 11).
 */
const VideoField: GroupFieldClientComponent = ({ path }) => {
  const { value, setValue } = useField<VideoValue>({ path });
  const { getDataByPath } = useForm();
  const { id: programmeId } = useDocumentInfo();
  // Payload document IDs are numeric for Programme; coerce for type safety.
  const programmeIdNum = programmeId != null ? Number(programmeId) : undefined;

  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const video: VideoValue = value ?? {};
  const status = video.status ?? "none";

  const dayId = resolveDayId(path, getDataByPath);
  const canUpload = Boolean(programmeIdNum) && Boolean(dayId);

  async function startUpload() {
    if (!canUpload) {
      setError("Save the day first, then upload its workout video.");
      return;
    }

    setError(null);
    try {
      const res = await fetch("/api/mux/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programmeId: programmeIdNum, dayId }),
      });

      if (!res.ok) {
        throw new Error("Upload request failed");
      }

      const data = (await res.json()) as { url: string; uploadId: string };
      setSignedUrl(data.url);
      setValue({ ...video, uploadId: data.uploadId, status: "uploading" });
    } catch {
      setError("Could not start the upload. Please try again.");
    }
  }

  function replaceVideo() {
    setSignedUrl(null);
    setProgress(0);
    setValue({
      uploadId: null,
      assetId: null,
      playbackId: null,
      status: "none",
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-border p-3">
      <p className="text-sm font-medium">Video</p>

      {status === "none" && (
        <div>
          <button
            type="button"
            onClick={startUpload}
            className="inline-flex items-center gap-2 rounded border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            🎥 Upload workout video
          </button>
          {error && <p className="mt-2 text-sm text-foreground/70">{error}</p>}
        </div>
      )}

      {status === "uploading" && (
        <>
          {signedUrl ? (
            <MuxUploader
              endpoint={signedUrl}
              type="bar"
              onProgress={(e) =>
                setProgress(Number((e as { detail?: unknown })?.detail ?? 0))
              }
              onSuccess={() => setValue({ ...video, status: "processing" })}
              onUploadError={() => setValue({ ...video, status: "errored" })}
            />
          ) : (
            <p className="text-sm text-foreground/70">Uploading…</p>
          )}
          {progress > 0 && (
            <p className="text-xs text-foreground/60">
              {Math.round(progress)}%
            </p>
          )}
        </>
      )}

      {status === "processing" && (
        <p className="text-sm text-foreground/70">Processing video…</p>
      )}

      {status === "ready" && video.playbackId && (
        <>
          <VideoPreview
            programmeId={programmeIdNum}
            dayId={dayId}
            playbackId={video.playbackId}
          />
          <div className="flex gap-4">
            <button
              type="button"
              onClick={replaceVideo}
              className="text-sm font-medium text-foreground/70 hover:text-foreground"
            >
              Replace video
            </button>
          </div>
        </>
      )}

      {status === "errored" && (
        <div>
          <p className="text-sm text-red-700">
            Upload failed. Please try again.
          </p>
          <button
            type="button"
            onClick={replaceVideo}
            className="mt-2 rounded border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
};

/** Extracts the enclosing day array-row path from the field path. */
function resolveDayId(
  fieldPath: string,
  getDataByPath: (path: string) => unknown,
): string | null {
  const segments = fieldPath.split(".");
  const dayIndex = segments.indexOf("days");
  if (dayIndex === -1 || dayIndex + 1 >= segments.length) {
    return null;
  }

  const dayPath = segments.slice(0, dayIndex + 2).join(".");
  const day = getDataByPath(dayPath) as { id?: string } | undefined;
  return day?.id ?? null;
}

/** Small player used for the coach's in-admin preview. */
function VideoPreview({
  programmeId,
  dayId,
  playbackId,
}: {
  programmeId: number | undefined;
  dayId: string | null;
  playbackId: string;
}) {
  const { token } = usePlaybackToken(programmeId, dayId, playbackId);
  return (
    <MuxPlayer
      playbackId={playbackId}
      tokens={token ? { playback: token } : undefined}
      className="aspect-video w-full"
    />
  );
}

/** Fetches a playback token for the admin's own preview (owner access). */
function usePlaybackToken(
  programmeId: number | undefined,
  dayId: string | null,
  playbackId: string,
) {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (!dayId || !programmeId) {
      return;
    }
    const params = new URLSearchParams({
      programmeId: String(programmeId),
      dayId,
    });
    fetch(`/api/mux/playback?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { token?: string | null } | null) =>
        setToken(data?.token ?? null),
      )
      .catch(() => setToken(null));
  }, [programmeId, dayId, playbackId]);

  return { token };
}

export default VideoField;
