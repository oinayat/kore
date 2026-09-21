"use client";

import { PlayIcon } from "@phosphor-icons/react";
import { useState } from "react";

type YouTubeFacadeProps = {
  youtubeId: string;
  title: string;
  thumbnailUrl: string;
};

/**
 * Click-to-load YouTube embed (lite facade). The page ships only a static
 * thumbnail — no YouTube JS or iframe until the visitor presses play. The
 * iframe uses youtube-nocookie (privacy-enhanced mode).
 */
export function YouTubeFacade({
  youtubeId,
  title,
  thumbnailUrl,
}: YouTubeFacadeProps) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="aspect-video w-full rounded-2xl border border-border"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play video: ${title}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-border focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {/* Stored thumbnail — remote host, so a plain img avoids extra config */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumbnailUrl}
        alt={title}
        loading="lazy"
        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-background/60 via-transparent to-transparent"
      />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 group-hover:scale-110">
          <PlayIcon className="size-6 translate-x-0.5" weight="fill" />
        </span>
      </span>
    </button>
  );
}
