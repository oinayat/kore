import { SectionHeading } from "@/features/pages/components/section-heading";
import type { YoutubeGridBlock, YoutubeVideo } from "@/payload-types";
import { getPayload } from "payload";

import configPromise from "@payload-config";

import { YouTubeFacade } from "@/features/youtube/components/youtube-facade";
import { thumbnailUrl as fallbackThumbnail } from "@/features/youtube/lib/youtube";

type YoutubeGridProps = {
  block: YoutubeGridBlock;
};

/**
 * Resolves the block's `videos` relationship, which arrives either populated
 * (objects with `youtubeId`) or as bare ids depending on the read depth.
 */
async function resolveVideos(
  videos: YoutubeGridBlock["videos"],
): Promise<YoutubeVideo[]> {
  if (!videos || videos.length === 0) return [];

  const populated = videos.filter(
    (video): video is YoutubeVideo =>
      typeof video === "object" && video !== null,
  );
  if (populated.length === videos.length) return populated;

  const ids = videos
    .filter((video): video is number => typeof video === "number")
    .map((id) => String(id));

  const payload = await getPayload({ config: configPromise });
  const result = await payload.find({
    collection: "youtube-videos",
    where: { id: { in: ids } },
    depth: 0,
    limit: ids.length,
  });
  return result.docs;
}

export default async function YoutubeGrid({ block }: YoutubeGridProps) {
  const videos = await resolveVideos(block.videos);

  if (videos.length === 0) {
    return null;
  }

  return (
    <section className="relative py-24 md:py-32">
      <div className="container mx-auto px-4 md:px-6">
        {(block.heading || block.accentWord) && (
          <SectionHeading
            eyebrow={block.eyebrow}
            heading={block.heading}
            accent={block.accentWord}
            align="left"
          />
        )}

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {videos
            .filter(
              (
                video,
              ): video is YoutubeVideo & { youtubeId: string; title: string } =>
                typeof video.youtubeId === "string",
            )
            .map((video) => (
              <div key={video.id} className="flex flex-col gap-3">
                <YouTubeFacade
                  youtubeId={video.youtubeId}
                  title={video.title || "YouTube video"}
                  thumbnailUrl={
                    video.thumbnailUrl || fallbackThumbnail(video.youtubeId)
                  }
                />
                {video.title && (
                  <div>
                    <h3 className="font-heading text-base font-bold tracking-tight">
                      {video.title}
                    </h3>
                    {video.author && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {video.author}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
