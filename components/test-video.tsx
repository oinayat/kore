"use client";

import MuxPlayer from "@mux/mux-player-react";

export default function TestVideo() {
  return (
    <MuxPlayer
      playbackId="rR8P8mSaKDzz02TsftugTUdI00cQPJX00oy"
      metadata={{
        video_title: "Product Test Video",
      }}
    />
  );
}
