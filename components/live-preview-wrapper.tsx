"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";

interface LivePreviewWrapperProps {
  children: ReactNode;
}

export default function LivePreviewWrapper({
  children,
}: LivePreviewWrapperProps) {
  const router = useRouter();

  return (
    <>
      {/* 
        Listens for 'save' events from Payload Admin.
        When triggered, it calls router.refresh() to re-fetch data on the server.
      */}
      <RefreshRouteOnSave
        refresh={router.refresh}
        serverURL={
          process.env.NEXT_PUBLIC_PAYLOAD_URL || "http://localhost:3001"
        }
      />
      {children}
    </>
  );
}
