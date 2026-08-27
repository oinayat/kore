"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SecureVideoPlayer } from "@/features/video/components/secure-video-player";
import MuxUploader from "@mux/mux-uploader-react";
import { useDocumentInfo, useField, useForm } from "@payloadcms/ui";
import { VideoIcon } from "@phosphor-icons/react/dist/ssr";
import type { GroupFieldClientComponent } from "payload";
import { useEffect, useState } from "react";

type VideoStatus = "none" | "uploading" | "ready" | "errored";

type VideoValue = {
  uploadId?: string | null;
  assetId?: string | null;
  playbackId?: string | null;
  status?: VideoStatus | null;
};

type UploadResponse = {
  url: string;
  uploadId: string;
};

const VideoField: GroupFieldClientComponent = ({ path }) => {
  // Each leaf field is registered independently in Payload's real form
  // state — these are the fields Save Draft / Publish dirty-checking and
  // the actual submit payload read from. We read and write these directly
  // instead of treating the group path itself as the data-bearing unit.
  const uploadIdField = useField<string | null>({ path: `${path}.uploadId` });
  const assetIdField = useField<string | null>({ path: `${path}.assetId` });
  const playbackIdField = useField<string | null>({
    path: `${path}.playbackId`,
  });
  const statusField = useField<VideoStatus | null>({ path: `${path}.status` });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { readOnly, formInitializing } = statusField;

  const { id: programmeId, collectionSlug, initialData } = useDocumentInfo();
  const { id } = useDocumentInfo();
  const { getDataByPath } = useForm();

  const dayId = resolveDayId(path, getDataByPath);

  const [creatingUpload, setCreatingUpload] = useState(false);
  const [uploadURL, setUploadURL] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [shouldPoll, setShouldPoll] = useState<boolean>(false);

  const initialVideo = getNestedValue(initialData, path) as
    VideoValue | undefined;

  // A video object is only "meaningful" if it actually carries a status.
  // An object like { uploadId: undefined, ..., status: undefined } should NOT count.
  function hasVideoData(
    candidate?: VideoValue | null,
  ): candidate is VideoValue {
    return !!candidate && candidate.status != null;
  }

  const liveVideo: VideoValue = {
    uploadId: uploadIdField.value ?? null,
    assetId: assetIdField.value ?? null,
    playbackId: playbackIdField.value ?? null,
    status: statusField.value ?? null,
  };

  const video = hasVideoData(liveVideo)
    ? liveVideo
    : hasVideoData(initialVideo)
      ? initialVideo
      : {};

  const status = video.status ?? "none";

  /**
   * Writes to the real leaf fields (not a synthetic group value), so
   * Payload's dirty-checking and submit payload immediately reflect the
   * change, and no unrelated re-render can silently rebuild this group
   * from stale children.
   */
  function setVideo(next: VideoValue) {
    uploadIdField.setValue(next.uploadId ?? null);
    assetIdField.setValue(next.assetId ?? null);
    playbackIdField.setValue(next.playbackId ?? null);
    statusField.setValue(next.status ?? null);
  }

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (shouldPoll && statusField.value === "uploading") {
      interval = setInterval(async () => {
        try {
          // 1. Fetch the latest DRAFT data
          const res = await fetch(
            `/api/${collectionSlug}/${id}?draft=true&depth=0`,
            {
              credentials: "include",
            },
          );

          if (!res.ok) throw new Error("Failed to fetch updates");

          const data = await res.json();

          // 2. Extract video from the nested structure using your path
          // path = "phases.0.days.0.workout.video"
          const videoData = getNestedValue(data, path) as
            VideoValue | undefined;

          // 3. Check if webhook updated the status
          if (
            videoData &&
            (videoData.status === "ready" || videoData.status === "errored")
          ) {
            // 4. SYNC: write straight to the real leaf fields
            setVideo(videoData);

            setShouldPoll(false);
            clearInterval(interval);
          }
        } catch (err) {
          console.error("Polling error:", err);
          setShouldPoll(false);
          clearInterval(interval);
        }
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldPoll, statusField.value, id, collectionSlug, path]);

  async function startUpload() {
    if (readOnly || !programmeId || !dayId) return;

    setCreatingUpload(true);
    setError(null);

    try {
      const response = await fetch("/api/mux/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programmeId: Number(programmeId), dayId }),
      });

      if (!response.ok) throw new Error("Failed to create Mux upload");
      const result = (await response.json()) as UploadResponse;

      const newVideoValue: VideoValue = {
        uploadId: result.uploadId,
        assetId: null,
        playbackId: null,
        status: "uploading",
      };

      setVideo(newVideoValue);

      setUploadURL(result.url);
    } catch (error) {
      console.error("[video-test] FAILED:", error);
      setError(
        error instanceof Error ? error.message : "Could not start the upload.",
      );
    } finally {
      setCreatingUpload(false);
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
              onClick={startUpload}
              disabled={readOnly || creatingUpload}
              className="w-full"
            >
              {creatingUpload ? (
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

            <MuxUploader
              endpoint={uploadURL}
              type="bar"
              onSuccess={() => {
                setShouldPoll(true);
              }}
            />
          </>
        )}

        {status === "uploading" && !uploadURL && (
          <p className="text-sm text-muted-foreground">Preparing upload...</p>
        )}

        {status === "ready" && video.playbackId && (
          <>
            <SecureVideoPlayer
              playbackId={video.playbackId}
              programmeId={Number(programmeId)}
              dayId={dayId!}
            />

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={startUpload}
            >
              Replace Video
            </Button>
          </>
        )}

        {status === "errored" && (
          <p className="text-sm text-destructive">Video processing failed.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default VideoField;

// Helper function to traverse nested paths like "phases.0.days.0.workout.video"
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getNestedValue(obj: any, path: string): any {
  return path.split(".").reduce((acc, part) => {
    return acc?.[part];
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
