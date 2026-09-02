"use client";

import { Badge } from "@/components/ui/badge";
import { SecureVideoPlayer } from "@/features/video/components/secure-video-player";
import { Programme } from "@/payload-types";
import MuxUploader from "@mux/mux-uploader-react";
import { useDocumentInfo, useField, useForm } from "@payloadcms/ui";
import { useEffect, useState } from "react";

type VideoStatus = "none" | "uploading" | "ready" | "errored";

type VideoValue = {
  uploadId?: string | null;
  assetId?: string | null;
  playbackId?: string | null;
  status?: VideoStatus | null;
};

interface TryVideoProps {
  path: string;
}

type UploadResponse = {
  url: string;
  uploadId: string;
};

function TryVideo({ path }: TryVideoProps) {
  const { id, hasPublishedDoc } = useDocumentInfo();
  const { getDataByPath } = useForm();

  // Register each actual Payload leaf field individually.
  const uploadIdField = useField<string | null>({
    path: `${path}.uploadId`,
  });

  const assetIdField = useField<string | null>({
    path: `${path}.assetId`,
  });

  const playbackIdField = useField<string | null>({
    path: `${path}.playbackId`,
  });

  const statusField = useField<VideoStatus | null>({
    path: `${path}.status`,
  });

  const [publishedDoc, setPublishedDoc] = useState<Programme | null>(null);
  const [creatingUpload, setCreatingUpload] = useState(false);

  // Temporary client-side value needed by MuxUploader.
  // This is NOT video state persisted in Payload.
  const [uploadURL, setUploadURL] = useState<string | null>(null);

  // Controls whether the browser should poll the persisted draft.
  const [shouldPoll, setShouldPoll] = useState(false);

  useEffect(() => {
    if (!id || !hasPublishedDoc || !path) return;

    let cancelled = false;

    fetch(`/api/programmes/${id}?depth=0`, {
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setPublishedDoc(data as Programme);
      })
      .catch(() => {
        if (!cancelled) setPublishedDoc(null);
      });

    return () => {
      cancelled = true;
    };
  }, [id, hasPublishedDoc, path]);

  /**
   * Poll the persisted Payload draft after Mux finishes uploading.
   *
   * Mux -> webhook -> Payload draft
   *
   * This effect watches the persisted draft until the webhook has written
   * either "ready" or "errored", then syncs that data into the live
   * Payload form fields.
   */
  useEffect(() => {
    if (!shouldPoll || !id || !path) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetch(
          `/api/programmes/${id}?draft=true&depth=0`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }

        const data = await response.json();

        const videoData = getAtPath(
          data as Record<string, unknown>,
          path,
        ) as VideoValue | null;

        console.log("[TryVideo] Polled draft video:", videoData);

        if (
          videoData &&
          (videoData.status === "ready" || videoData.status === "errored")
        ) {
          console.log(
            "[TryVideo] Webhook result found, syncing form state:",
            videoData,
          );

          // Update the real Payload leaf fields individually.
          uploadIdField.setValue(videoData.uploadId ?? null);
          assetIdField.setValue(videoData.assetId ?? null);
          playbackIdField.setValue(videoData.playbackId ?? null);
          statusField.setValue(videoData.status);

          setShouldPoll(false);
        }
      } catch (error) {
        console.error("[TryVideo] Polling error:", error);
        setShouldPoll(false);
      }
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [
    shouldPoll,
    id,
    path,
    uploadIdField,
    assetIdField,
    playbackIdField,
    statusField,
  ]);

  const dayId = resolveDayId(path, getDataByPath);

  async function createUpload() {
    if (!id) return;

    setCreatingUpload(true);

    try {
      const response = await fetch("/api/mux/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          programmeId: Number(id),
          dayId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const result = (await response.json()) as UploadResponse;

      console.log("[TryVideo] Direct Upload created:", result);
      console.log("[TryVideo] upload URL:", result.url);
      console.log("[TryVideo] upload ID:", result.uploadId);

      // Update the real Payload leaf fields individually.
      uploadIdField.setValue(result.uploadId);
      statusField.setValue("uploading");

      // The URL is only needed by the browser/MuxUploader.
      setUploadURL(result.url);
    } catch (error) {
      console.error("[TryVideo] Failed to create upload:", error);
    } finally {
      setCreatingUpload(false);
    }
  }

  // Current edited/draft form state.
  const draft: VideoValue = {
    uploadId: uploadIdField.value ?? null,
    assetId: assetIdField.value ?? null,
    playbackId: playbackIdField.value ?? null,
    status: statusField.value ?? null,
  };

  const published = getAtPath(
    publishedDoc as Record<string, unknown> | null,
    path,
  ) as VideoValue | null;

  // Prefer the current form value.
  // Fall back to the published video's playback ID when the form has none.
  const previewPlaybackId =
    playbackIdField.value ?? published?.playbackId ?? null;

  return (
    <div>
      <h4>Draft</h4>
      <p>uploadId: {draft.uploadId ?? "—"}</p>
      <p>assetId: {draft.assetId ?? "—"}</p>
      <p>playbackId: {draft.playbackId ?? "—"}</p>
      <p>status: {draft.status ?? "—"}</p>

      <h4>Published</h4>
      <p>uploadId: {published?.uploadId ?? "—"}</p>
      <p>assetId: {published?.assetId ?? "—"}</p>
      <p>playbackId: {published?.playbackId ?? "—"}</p>
      <p>status: {published?.status ?? "—"}</p>

      {statusField.value === "none" ? (
        <button type="button" onClick={createUpload} disabled={creatingUpload}>
          {creatingUpload ? "Creating..." : "Create Direct Upload"}
        </button>
      ) : null}

      {statusField.value === "uploading" && uploadURL ? (
        <MuxUploader
          endpoint={uploadURL}
          type="bar"
          onSuccess={() => {
            console.log("[TryVideo] Mux upload succeeded, starting polling");
            setShouldPoll(true);
          }}
        />
      ) : null}

      {previewPlaybackId ? (
        <div className="twp">
          {/* <div className="aspect-video rounded-md bg-muted flex items-center justify-center">
            Video preview placeholder
          </div> */}
          <SecureVideoPlayer
            playbackId={previewPlaybackId}
            programmeId={Number(id)}
            dayId={dayId!}
          />

          <div className="mb-2 flex justify-end">
            <Badge variant="destructive">Previewing: {previewPlaybackId}</Badge>
          </div>
        </div>
      ) : null}
    </div>
  );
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

function getAtPath(
  source: Record<string, unknown> | null | undefined,
  path: string,
): unknown {
  if (!source || !path) return null;

  return path.split(".").reduce<unknown>((acc, key) => {
    if (typeof acc !== "object" || acc === null) return null;
    return (acc as Record<string, unknown>)[key];
  }, source);
}

export default TryVideo;
