/**
 * Public YouTube videos seeded for the homepage `youtubeGrid` block.
 * Real, long-standing fitness videos (verified live against YouTube's
 * oEmbed endpoint at seed-authoring time) used purely as showoff/demo
 * content. Titles are left empty so the collection's beforeChange hook
 * fetches fresh metadata from YouTube at create time; the renderer falls
 * back gracefully if a fetch fails (default title + static thumbnail).
 */
export type YoutubeVideoSeed = {
  key: string;
  url: string;
};

export const youtubeVideosData: YoutubeVideoSeed[] = [
  {
    key: "bodyCoachActive8",
    url: "https://www.youtube.com/watch?v=EDC-plCTBbc",
  },
  {
    key: "p90x2InsideLook",
    url: "https://www.youtube.com/watch?v=NIqiUy0zL-g",
  },
  {
    key: "p90xReview",
    url: "https://www.youtube.com/watch?v=X6Dido2BmHQ",
  },
  {
    key: "p90xResults",
    url: "https://www.youtube.com/watch?v=s0ZuFyAH7XQ",
  },
];
