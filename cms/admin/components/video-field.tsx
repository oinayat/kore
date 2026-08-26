"use client";

import MuxUploader from "@mux/mux-uploader-react";
import { VideoIcon } from "@phosphor-icons/react/dist/ssr";
import type { GroupFieldClientComponent } from "payload";
import { useState } from "react";

import {
  useAllFormFields,
  useDocumentInfo,
  useField,
  useForm,
} from "@payloadcms/ui";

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
  const { value, readOnly, formInitializing } = useField<VideoValue>({
    path,
  });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [fields, dispatchFields] = useAllFormFields();
  const { id: programmeId } = useDocumentInfo();
  const { getDataByPath } = useForm();

  const dayId = resolveDayId(path, getDataByPath);

  console.log("[video-debug]", {
    path,
    value,
    formInitializing,
  });

  const [creatingUpload, setCreatingUpload] = useState(false);
  const [uploadURL, setUploadURL] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const video = value ?? {};
  const status = video.status ?? "none";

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
