"use client";

import MuxUploader from "@mux/mux-uploader-react";
import { useDocumentInfo, useField, useForm } from "@payloadcms/ui";
import { VideoIcon } from "@phosphor-icons/react/dist/ssr";
import type { GroupFieldClientComponent } from "payload";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SecureVideoPlayer } from "@/features/video/components/secure-video-player";

type VideoStatus = "none" | "uploading" | "ready" | "errored";

type UploadResponse = {
  url: string;
  uploadId: string;
};

const POLL_INTERVAL_MS = 1500;
const POLL_TIMEOUT_MS = 3 * 60 * 1000;

const VideoField: GroupFieldClientComponent = ({ path }) => {
  // Real Payload leaf fields — dirty-checking and the submit payload read
  // from these directly, so all writes go here rather than to a synthetic
  // group value.
  const uploadIdField = useField<string | null>({ path: `${path}.uploadId` });
  const assetIdField = useField<string | null>({ path: `${path}.assetId` });
  const playbackIdField = useField<string | null>({
    path: `${path}.playbackId`,
  });
  const statusField = useField<VideoStatus | null>({ path: `${path}.status` });

  const { readOnly } = statusField;

  const { id: programmeId, collectionSlug } = useDocumentInfo();
  const { getDataByPath } = useForm();
  const dayId = resolveDayId(path, getDataByPath);

  const [pending, setPending] = useState(false);
  const [uploadURL, setUploadURL] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const status: VideoStatus = statusField.value ?? "none";

  /**
   * Polls the persisted DRAFT doc until the webhook writes "ready" or
   * "errored" for the upload we're currently waiting on.
   *
   * Keyed off `uploadIdField.value` (a real, persisted field) rather than
   * local component state, so this also recovers correctly if the admin
   * reloads the page mid-upload — the field's initial value already reflects
   * whatever the server persisted when the upload started.
   *
   * Each poll result is checked against the uploadId we expect before being
   * treated as authoritative — this is what prevents a slow/stale response
   * from a previous attempt being mistaken for completion of this one.
   */
  useEffect(() => {
    const expectedUploadId = uploadIdField.value;

    if (status !== "uploading" || !expectedUploadId || !programmeId) return;

    const startedAt = Date.now();
    let cancelled = false;

    const interval = setInterval(async () => {
      if (cancelled) return;

      if (Date.now() - startedAt > POLL_TIMEOUT_MS) {
        cancelled = true;
        clearInterval(interval);
        setTimedOut(true);
        return;
      }

      try {
        const res = await fetch(
          `/api/${collectionSlug}/${programmeId}?draft=true&depth=0`,
          { credentials: "include" },
        );

        if (!res.ok) throw new Error(`Request failed: ${res.status}`);

        const data = await res.json();
        const videoData = getNestedValue(data, path) as
          | {
              uploadId?: string | null;
              assetId?: string | null;
              playbackId?: string | null;
              status?: VideoStatus | null;
            }
          | undefined;

        if (!videoData || videoData.uploadId !== expectedUploadId) return;

        if (videoData.status === "ready" || videoData.status === "errored") {
          uploadIdField.setValue(videoData.uploadId ?? null);
          assetIdField.setValue(videoData.assetId ?? null);
          playbackIdField.setValue(videoData.playbackId ?? null);
          statusField.setValue(videoData.status);

          cancelled = true;
          clearInterval(interval);
        }
      } catch (err) {
        console.error("[video-field] polling error:", err);
      }
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, uploadIdField.value, programmeId, collectionSlug, path]);

  /**
   * Starts a new Mux Direct Upload — used for both the first upload and
   * every subsequent replace; the server treats them identically (see
   * features/video/lib/upload.ts). By the time this resolves, the server has
   * already persisted {uploadId, status: "uploading"} to the draft, so we
   * mirror that locally for an instant UI update rather than waiting on the
   * first poll tick.
   */
  async function startOrReplaceUpload() {
    if (readOnly || !programmeId || !dayId) return;

    setPending(true);
    setError(null);
    setTimedOut(false);

    try {
      const response = await fetch("/api/mux/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ programmeId: Number(programmeId), dayId }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(body.error ?? "Failed to start upload");
      }

      const result = (await response.json()) as UploadResponse;

      uploadIdField.setValue(result.uploadId);
      assetIdField.setValue(null);
      playbackIdField.setValue(null);
      statusField.setValue("uploading");

      setUploadURL(result.url);
    } catch (err) {
      console.error("[video-field] startOrReplaceUpload failed:", err);
      setError(
        err instanceof Error ? err.message : "Could not start the upload.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="w-full border-none bg-background shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Workout Video</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 pt-0">
        {status === "none" && (
          <>
            <Button
              type="button"
              onClick={startOrReplaceUpload}
              disabled={readOnly || pending}
              className="w-full"
            >
              {pending ? (
                "Preparing upload..."
              ) : (
                <>
                  <VideoIcon size={18} className="mr-2" />
                  Add workout video
                </>
              )}
            </Button>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </>
        )}

        {status === "uploading" && uploadURL && (
          <>
            <p className="text-sm text-muted-foreground">Uploading video...</p>
            {/* Keyed on the URL so a replace always mounts a fresh
                uploader rather than reusing a previous session's state. */}
            <MuxUploader key={uploadURL} endpoint={uploadURL} type="bar" />
            {timedOut && (
              <p className="text-sm text-destructive">
                This is taking longer than expected. It may still complete —
                reopen this document shortly to check, or try again.
              </p>
            )}
          </>
        )}

        {status === "uploading" && !uploadURL && (
          <p className="text-sm text-muted-foreground">
            Processing — reopen this document to check progress.
          </p>
        )}

        {status === "ready" && playbackIdField.value && (
          <>
            <SecureVideoPlayer
              playbackId={playbackIdField.value}
              programmeId={Number(programmeId)}
              dayId={dayId!}
            />
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={readOnly || pending}
              onClick={startOrReplaceUpload}
            >
              {pending ? "Replacing video..." : "Replace Video"}
            </Button>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </>
        )}

        {status === "errored" && (
          <>
            <p className="text-sm text-destructive">Video processing failed.</p>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={readOnly || pending}
              onClick={startOrReplaceUpload}
            >
              {pending ? "Retrying..." : "Try Again"}
            </Button>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default VideoField;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getNestedValue(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, part) => {
    if (typeof acc !== "object" || acc === null) return undefined;
    return (acc as Record<string, unknown>)[part];
  }, obj);
}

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
