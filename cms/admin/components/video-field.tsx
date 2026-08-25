"use client";

import MuxPlayer from "@mux/mux-player-react";
import MuxUploader from "@mux/mux-uploader-react";
import { VideoIcon } from "@phosphor-icons/react/dist/ssr";
import type { GroupFieldClientComponent } from "payload";
import { useState } from "react";

import { useDocumentInfo, useField, useForm } from "@payloadcms/ui";

import type { Programme } from "@/payload-types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type VideoValue = {
  uploadId?: string | null;
  assetId?: string | null;
  playbackId?: string | null;
  status?: "none" | "uploading" | "ready" | "errored" | null;
};

type UploadResponse = {
  url: string;
  uploadId: string;
  document: Programme;
};

const VideoField: GroupFieldClientComponent = ({ path }) => {
  const { value, setValue, readOnly } = useField<VideoValue>({
    path,
  });

  const { getDataByPath } = useForm();

  const { id: programmeId, updateSavedDocumentData } = useDocumentInfo();

  const [creatingUpload, setCreatingUpload] = useState(false);
  const [uploadURL, setUploadURL] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const video = value ?? {};
  const status = video.status ?? "none";

  const programmeIdNum = programmeId != null ? Number(programmeId) : undefined;

  const dayId = resolveDayId(path, getDataByPath);

  const canUpload = Boolean(programmeIdNum) && Boolean(dayId);

  async function startUpload() {
    if (readOnly || !programmeIdNum || !dayId) {
      return;
    }

    setError(null);
    setCreatingUpload(true);
    setProgress(0);

    try {
      const response = await fetch("/api/mux/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          programmeId: programmeIdNum,
          dayId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create upload");
      }

      const result = (await response.json()) as UploadResponse;

      /*
       * IMPORTANT:
       *
       * The server has already persisted:
       *
       * status = uploading
       * uploadId = ...
       *
       * Tell Payload Admin that this is now the saved
       * document state. This prevents the
       * "Document modified" warning.
       */
      updateSavedDocumentData(result.document);

      /*
       * Update the local field immediately so the
       * Mux uploader appears without waiting for anything.
       */
      setValue({
        ...video,
        uploadId: result.uploadId,
        assetId: null,
        playbackId: null,
        status: "uploading",
      });

      setUploadURL(result.url);
    } catch {
      setError("Could not start the upload. Please try again.");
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
              disabled={!canUpload || readOnly || creatingUpload}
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

            {!canUpload && (
              <p className="text-sm text-muted-foreground">
                Save the programme before uploading a video.
              </p>
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}
          </>
        )}

        {status === "uploading" && uploadURL && (
          <>
            <div className="flex justify-between text-sm">
              <span>Uploading video...</span>

              <span className="text-muted-foreground">
                {Math.round(progress)}%
              </span>
            </div>

            <Progress value={progress} />

            <MuxUploader
              endpoint={uploadURL}
              type="bar"
              onProgress={(event) => {
                const detail = (
                  event as {
                    detail?: unknown;
                  }
                ).detail;

                setProgress(Number(detail ?? 0));
              }}
            />
          </>
        )}

        {status === "uploading" && !uploadURL && (
          <p className="text-sm text-muted-foreground">Preparing upload...</p>
        )}

        {status === "ready" && video.playbackId && (
          <MuxPlayer
            playbackId={video.playbackId}
            streamType="on-demand"
            controls
          />
        )}

        {status === "errored" && (
          <p className="text-sm text-destructive">
            Video processing failed. Please upload the video again.
          </p>
        )}
      </CardContent>
    </Card>
  );
};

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

export default VideoField;
