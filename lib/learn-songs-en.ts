import type { Song } from "@/lib/songs";

// Difficulty-ordered beginner practice songs for the English /learn page,
// curated from lib/songs.ts (easy -> hard). Each song's notation is
// copy-ready for the /convert converter.
export interface LearnSong {
  difficulty: 1 | 2 | 3;
  difficultyLabel: string;
  title: string;
  sourceSlug: string;
  key: Song["key"];
  time: Song["time"];
  tempo: number;
  hint: string;
  notation: string;
}

export const LEARN_SONGS_EN: LearnSong[] = [
  {
    difficulty: 1,
    difficultyLabel: "Easiest",
    title: "Ode to Joy",
    sourceSlug: "ode-to-joy",
    key: "C",
    time: "4/4",
    tempo: 120,
    hint: "Only the digits 1–5, all quarter notes, no underscores or octave dots.",
    notation: "3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3 2 2 - | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 1 1 -",
  },
  {
    difficulty: 1,
    difficultyLabel: "Easiest",
    title: "Twinkle Twinkle Little Star",
    sourceSlug: "twinkle-twinkle-little-star",
    key: "C",
    time: "4/4",
    tempo: 72,
    hint: "Quarter notes and dashes only; bar lines keep it in 4/4 measures.",
    notation: "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -",
  },
  {
    difficulty: 2,
    difficultyLabel: "Building up",
    title: "Mary Had a Little Lamb",
    sourceSlug: "mary-had-a-little-lamb",
    key: "C",
    time: "4/4",
    tempo: 100,
    hint: "Eight measures with repeated-note hooks and held phrase endings.",
    notation: "3 2 1 2 | 3 3 3 - | 2 2 2 - | 3 5 5 - |\n3 2 1 2 | 3 3 3 3 | 2 2 3 2 | 1 - - -",
  },
  {
    difficulty: 2,
    difficultyLabel: "Building up",
    title: "Two Tigers",
    sourceSlug: "two-tigers",
    key: "C",
    time: "4/4",
    tempo: 100,
    hint: "Adds eighth notes: 5_ is a half-beat note, two per beat.",
    notation: "1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - | 5_ 6_ 5_ 4_ 3 1 | 5_ 6_ 5_ 4_ 3 1 | 2 5 1 - | 2 5 1 -",
  },
  {
    difficulty: 3,
    difficultyLabel: "Hardest",
    title: "Jasmine Flower",
    sourceSlug: "jasmine-flower",
    key: "F",
    time: "4/4",
    tempo: 80,
    hint: "Beamed sixteenth groups and a high octave dot (1'); set 1 = F in the converter.",
    notation: "3 3_5_ (6_1'_) 1'_6_ | 5 (5_6_) 5 - |\n3 3_5_ (6_1'_) 1'_6_ | 5 (5_6_) 5 - |\n5 5 5 (3_5_) | 6 6 5 - |\n3 (2_3_) 5 (3_2_) | 1 (1_2_) 1 -",
  },
];
