"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SecureVideoPlayer } from "@/features/video/components/secure-video-player";
import MuxUploader from "@mux/mux-uploader-react";
import {
  useAllFormFields,
  useDocumentInfo,
  useField,
  useForm,
} from "@payloadcms/ui";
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
  const { value, readOnly, formInitializing } = useField<VideoValue>({
    path,
  });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [fields, dispatchFields] = useAllFormFields();
  const { id: programmeId, collectionSlug, initialData } = useDocumentInfo();
  const { id } = useDocumentInfo();
  const { getDataByPath } = useForm();
  console.log("ORIGINAL DOCUMENT:", initialData);

  const dayId = resolveDayId(path, getDataByPath);

  console.log("[video-debug]", {
    path,
    value,
    formInitializing,
  });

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

  const video = hasVideoData(value)
    ? value
    : hasVideoData(initialVideo)
      ? initialVideo
      : {};

  const status = video.status ?? "none";

  console.log("[video-state]", {
    path,
    initialVideo,
    currentValue: value,
    resolvedVideo: video,
    status: video.status,
  });

  // Temporary: Log the full document on mount
  useEffect(() => {
    if (!id || !collectionSlug) return;

    fetch(`/api/${collectionSlug}/${id}?draft=true&depth=1`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(
          "[video-test] FULL DOCUMENT:",
          JSON.stringify(data, null, 2),
        );
      })
      .catch((err) => console.error("[video-test] Fetch error:", err));
  }, [id, collectionSlug]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (shouldPoll && value?.status === "uploading") {
      interval = setInterval(async () => {
        console.log("[video-poll] POLLING TRIGGERED", {
          path,
          id,
          collectionSlug,
          currentStatus: value?.status,
          timestamp: new Date().toISOString(),
        });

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
          const videoData = getNestedValue(data, path);
          console.log("[video-poll] RESPONSE", {
            videoData,
            status: videoData?.status,
          });

          // 3. Check if webhook updated the status
          if (videoData && videoData.status !== "uploading") {
            console.log("[video-poll] STATUS CHANGED — STOPPING POLL", {
              oldStatus: value?.status,
              newStatus: videoData.status,
            });

            // 4. SYNC: Update BOTH value and initialValue
            dispatchFields({
              type: "UPDATE",
              path,
              value: videoData,
              initialValue: videoData,
              valid: true,
            });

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
  }, [shouldPoll, value?.status, id, collectionSlug, path, dispatchFields]);

  async function startUpload() {
    if (readOnly || !programmeId || !dayId) return;

    console.log("[video-test] ================================");
    console.log("[video-test] START");
    console.log("[video-test] field path:", path);
    console.log("[video-test] current Payload value:", value);
    console.log("[video-test] programmeId:", programmeId);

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

      // ✅ CRITICAL: Use dispatchFields to update BOTH value AND initialValue
      // This prevents Payload from reverting the field on the next render
      dispatchFields({
        type: "UPDATE",
        path,
        value: newVideoValue,
        initialValue: newVideoValue, // ← This is the key fix
        valid: true,
      });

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
                console.log("[video-test] MUX FILE UPLOAD COMPLETE");
                console.log("[video-poll] STARTING POLLING");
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
