"use client";

import MuxUploader from "@mux/mux-uploader-react";
import { VideoIcon } from "@phosphor-icons/react/dist/ssr";
import type { GroupFieldClientComponent } from "payload";
import { useState } from "react";

import { useDocumentInfo, useField, useForm } from "@payloadcms/ui";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
  const { getDataByPath } = useForm();

  const { id: programmeId } = useDocumentInfo();

  const dayId = resolveDayId(path, getDataByPath);
  const { value, setValue, readOnly } = useField<VideoValue>({
    path,
  });

  const [creatingUpload, setCreatingUpload] = useState(false);
  const [uploadURL, setUploadURL] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const video = value ?? {};
  const status = video.status ?? "none";

  async function startUpload() {
    if (readOnly || !programmeId || !dayId) {
      return;
    }

    console.log("[video-test] ================================");
    console.log("[video-test] START");
    console.log("[video-test] field path:", path);
    console.log("[video-test] current Payload value:", value);
    console.log("[video-test] programmeId:", programmeId);

    setError(null);
    setCreatingUpload(true);

    try {
      /*
       * Ask our server to create the Mux Direct Upload.
       *
       * IMPORTANT:
       * The server should only create the Mux upload for this test.
       * It should NOT update the Programme document.
       */
      const response = await fetch("/api/mux/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          programmeId: Number(programmeId),
          dayId,
        }),
      });

      console.log("[video-test] API response:", response.status);

      if (!response.ok) {
        throw new Error("Failed to create Mux upload");
      }

      const result = (await response.json()) as UploadResponse;

      console.log("[video-test] Mux upload created");
      console.log("[video-test] uploadId:", result.uploadId);
      console.log("[video-test] uploadURL:", result.url);

      /*
       * THIS IS THE TEST.
       *
       * The component is attached directly to:
       *
       * phases.X.days.X.workout.video
       *
       * Therefore setValue() updates the ENTIRE video group in
       * Payload's client-side form state.
       */
      const uploadingVideo: VideoValue = {
        ...video,
        uploadId: result.uploadId,
        assetId: null,
        playbackId: null,
        status: "uploading",
      };

      console.log("[video-test] BEFORE setValue:", uploadingVideo);

      await setValue(uploadingVideo);

      console.log("[video-test] AFTER setValue");
      console.log("[video-test] Payload value should now be:", uploadingVideo);

      /*
       * Store the Direct Upload URL only in local React state.
       *
       * We do NOT put the URL into the Payload document.
       */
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
              }}
            />
          </>
        )}

        {status === "uploading" && !uploadURL && (
          <p className="text-sm text-muted-foreground">Preparing upload...</p>
        )}

        {status === "ready" && (
          <p className="text-sm text-muted-foreground">Video ready.</p>
        )}

        {status === "errored" && (
          <p className="text-sm text-destructive">Video processing failed.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default VideoField;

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
