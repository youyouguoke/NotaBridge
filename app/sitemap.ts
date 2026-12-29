import type { MetadataRoute } from "next";
import { SONGS } from "@/lib/songs";
import { LESSONS } from "@/lib/learn";

// Required for output: 'export' — metadata routes must be statically generated.
export const dynamic = "force-static";

const BASE_URL = "https://notabridge.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths: string[] = [
    "",
    "/convert",
    "/bpm-finder",
    "/key-finder",
    "/chord-finder",
    "/metronome",
    "/tuner",
    "/compare",
    "/learn",
    "/guide",
    "/privacy",
    "/terms",
    "/numbered-notation-symbols",
    "/numbered-notation-to-staff-notation",
    "/zh",
    "/zh/convert",
    "/zh/bpm-finder",
    "/zh/key-finder",
    "/zh/chord-finder",
    "/zh/metronome",
    "/zh/tuner",
    "/zh/compare",
    "/zh/learn",
    "/zh/privacy",
    "/zh/terms",
  ];

  // Only include slugs whose page data exists, so the sitemap never lists a 404.
  const comparePaths: string[] = SONGS.flatMap((song) =>
    ["/compare/", "/zh/compare/"].map((prefix) => prefix + song.slug)
  );
  const learnPaths: string[] = LESSONS.flatMap((lesson) =>
    ["/learn/", "/zh/learn/"].map((prefix) => prefix + lesson.slug)
  );

  return [...staticPaths, ...comparePaths, ...learnPaths].map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
