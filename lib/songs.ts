export interface Song {
  slug: string;
  title: string;
  titleZh?: string;
  composer: string;
  key: "C" | "G" | "D" | "F" | "Bb";
  time: "4/4" | "3/4" | "2/4" | "6/8";
  tempo: number;
  notation: string;
  lyrics?: string;
  lyricsEn?: string;
  measuresPerRow?: number;
  status: "Public Domain" | "Traditional";
  tags: string[];
  hideGenericGuide?: boolean;
  guideSections?: { heading: string; body: string[]; notation?: string }[];
  faq?: { q: string; a: string }[];
}

export const SONGS: Song[] = [
  {
    slug: "twinkle-twinkle-little-star",
    title: "Twinkle Twinkle Little Star",
    titleZh: "小星星",
    composer: "Traditional",
    key: "C",
    time: "4/4",
    tempo: 72,
    notation: "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - | 5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - | 1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -",
    lyrics: "Twin kle twin kle lit tle star | How I won der what you are | Up a bove the world so high | Like a dia mond in the sky | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are | Twin kle twin kle lit tle star | How I won der what you are",
    status: "Public Domain",
    tags: ["children", "english", "beginner"],
  },
  {
    slug: "ode-to-joy", // dedicated guide rendered by SongGuide in app/compare/[slug]/page.tsx
    title: "Ode to Joy",
    titleZh: "欢乐颂",
    composer: "Ludwig van Beethoven",
    key: "C",
    time: "4/4",
    tempo: 120,
    notation: "3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3 2 2 - | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 1 1 -",
    lyrics: "欢 乐 女 神 | 圣 洁 美 丽 | 灿 烂 光 芒 | 照 大 地 | 我 们 心 中 | 充 满 热 情 | 来 到 你 的 | 圣 殿 里",
    lyricsEn: "Joy- ful, joy- ful, | we a- dore Thee, | God of glo- ry, | Lord of love; | Hearts un- fold like | flowers be- fore Thee, | o- pen- ing to | the sun a- bove.",
    status: "Public Domain",
    tags: ["classical", "english", "beginner"],
    hideGenericGuide: true,
    guideSections: [
      {
        heading: "欢乐颂简谱（可直接粘贴）",
        body: [
          "This is the opening strain of Ode to Joy (欢乐颂) in C major (1 = C), 4/4, tempo q=120 — the famous melody everyone recognizes from Beethoven's Ninth Symphony. Copy the block below, open the converter, and paste it in — you will reproduce this page's numbered notation exactly: same melody, same bar lines, same rhythms.",
          "Spaces separate beats, | draws a bar line, and - holds one extra beat. The whole tune uses only the digits 1, 2, 3, 4 and 5 — no underscores, no octave dots, no dotted rhythms — so it pastes and parses with zero surprises. The eight measures above cover the first half of the tune; the second half repeats the same opening phrase and cadences the same way, so these digits carry you through the whole melody.",
        ],
        notation: "3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3 2 2 - | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 1 1 -",
      },
      {
        heading: "五线谱对照（C 大调 · 4/4）",
        body: [
          "The two panels above — Numbered Notation and Staff Notation — are rendered from the same parsed data, so they are guaranteed to agree. In the C-major staff view, digit 1 sits on the first ledger line below the staff (middle C), 3 on the first line (E), and 5 on the second line (G); every held note (-) appears as an open half notehead without a stem.",
          "Hover any note to highlight its twin in the other notation: the opening 3 3 4 5 lights up in both views at once, so you can see exactly how a digit in jianpu lands on a line or space in staff notation.",
        ],
      },
      {
        heading: "Line-by-line lyrics against the numbers",
        body: [
          "Every syllable gets exactly one note. Phrase one: Joy-ful-joy-ful over 3 3 4 5. Phrase two: we-a-dore-Thee over 5 4 3 2. Phrase four: Lord-of-love — three syllables over 3 2 2, with the held 2 carrying the last syllable an extra beat. The Chinese line 欢乐女神 · 圣洁美丽 · 灿烂光芒 · 照大地 maps syllable-for-syllable to the same digits, one character per note.",
          "The lyric lines are typed with single spaces between syllables and | between measures, mirroring the notation string; the parser assigns syllables to notes in order. Paste the notation block above together with a lyric line and the text appears under both the numbered and staff renderers — English on the English page, 欢乐颂 on the Chinese page.",
        ],
      },
      {
        heading: "音域与演唱难点",
        body: [
          "The melody spans 1 to 5 in C major — middle C to G, a perfect fifth — and never leaves 1–5. That is exactly why beginners pick it: no octave dots, no 6 or 7, and the highest note (5) is reached by step from 4, not by leap. It sits comfortably for almost any voice.",
          "The only mild difficulty is the repeated-note openings (3 3 …) and keeping tempo 120 steady, which is brisk for singing. Try 80–90 in the converter for practice, then bring it back to 120. Rhythmically everything is a quarter note or a held note — nothing faster than one note per beat.",
        ],
      },
      {
        heading: "换调示例：C 调到 G 调的数字变化",
        body: [
          "Numbered notation is movable-do, so the digits never change — only the key does. Opening phrase in C major (1 = C): 3 3 4 5, which sounds E–E–F–G. Switch the converter to G major (1 = G) and the same digits sound B–B–C–D — a perfect fifth higher, ideal if C feels too low for the singer.",
          "Nothing in the pasted string moves. The staff simply redraws with one sharp (F#) in the key signature, and the whole melody shifts up five scale steps. The same is true for D, F or Bb — pick the key that fits.",
        ],
      },
      {
        heading: "用转换器自己改调、改速度",
        body: [
          "Step 1 — copy: select and copy the full notation block shown in the first section above. Step 2 — paste: open the converter and paste the block into the input box; the score renders as you type and matches this page exactly. Step 3 — reproduce and adjust: switch the key from C to G (or any other key) and both the numbered and staff views transpose together in one step, exactly as in the C→G worked example above.",
          "You can also change the tempo (try 80 for practice, 120 for a lively run-through) and hover any note to see its twin in the other notation. Each view has its own download button, so you can export a PNG of the numbered notation, the staff notation, or both — no payment or account needed.",
        ],
      },
    ],
    faq: [
      {
        q: "What does the dash in 3 2 2 - mean?",
        a: "A dash after a digit holds that note one extra beat, so 2 - is a half note (two beats) in 4/4. Ode to Joy uses dashes only at the end of phrases four and eight — everything else is a plain quarter note, one digit per beat.",
      },
      {
        q: "为什么欢乐颂的简谱里没有 6 和 7？",
        a: "整段旋律只在 1 到 5 之间进行，最高的 5 也是从 4 级进到达，从不出现 6、7，也不需要高音点或低音点。这正是它被广泛用作入门曲的原因：五个数字就能唱完整首歌。",
      },
      {
        q: "Is the English lyric line aligned note for note?",
        a: "Yes. Each measure carries exactly as many syllables as it has notes: four for the 3 3 4 5 phrases, three for the closing 3 2 2 - / 2 1 1 - phrases, with the dash holding the final syllable an extra beat. Keep single spaces between syllables and | between measures, and the parser places every syllable under the right note.",
      },
      {
        q: "How is Ode to Joy different from Two Tigers as a beginner song?",
        a: "Both stay inside a fifth and use only quarter notes and held notes. Two Tigers adds beamed eighth notes (5_ 6_ 5_ 4_) in its middle phrases; Ode to Joy has none, so it is the simpler rhythm — the challenge is only keeping the brisk q=120 steady while singing.",
      },
    ],
  },
  {
    slug: "mary-had-a-little-lamb",
    title: "Mary Had a Little Lamb",
    titleZh: "玛丽有只小羊羔",
    composer: "Traditional",
    key: "C",
    time: "4/4",
    tempo: 100,
    notation: "3 2 1 2 | 3 3 3 - | 2 2 2 - | 3 5 5 - |\n3 2 1 2 | 3 3 3 3 | 2 2 3 2 | 1 - - - ||",
    lyrics: "玛 丽 有 只 | 小 羊 羔， | 小 羊 羔， | 小 羊 羔。 |\n玛 丽 有 只 | 小 羊 羔 呀 | 洁 白 羊 毛 | 毛。",
    lyricsEn: "Mar - y had a | lit - tle lamb, | lit - tle lamb, | lit - tle lamb, |\nMar - y had a | lit - tle lamb, its | fleece was white as | snow.",
    status: "Public Domain",
    tags: ["children", "chinese", "beginner"],
  },
  {
      slug: "two-tigers", // dedicated guide rendered by SongGuide in app/compare/[slug]/page.tsx
    title: "Two Tigers",
    titleZh: "两只老虎",
    composer: "Traditional",
    key: "C",
    time: "4/4",
    tempo: 100,
    notation: "1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - | 5_ 6_ 5_ 4_ 3 1 | 5_ 6_ 5_ 4_ 3 1 | 2 5 1 - | 2 5 1 -",
    lyrics: "两 只 老 虎 | 两 只 老 虎 | 跑 得 快 | 跑 得 快 | 一 只 没 有 尾 巴 | 一 只 没 有 尾 巴 | 真 奇 怪 | 真 奇 怪",
    lyricsEn: "Lit tle ti gers | Lit tle ti gers | Run so fast | Run so fast | Tell me where you're go ing | Tell me where you're go ing | Let me know | Let me know",
    status: "Public Domain",
    tags: ["children", "chinese", "beginner"],
    hideGenericGuide: true,
    guideSections: [
      {
        heading: "两只老虎简谱（可直接粘贴）",
        body: [
          "This is the whole tune of Two Tigers (两只老虎) in C major (1 = C), 4/4, tempo 100. Copy the block below, open the converter, and paste it in — you will reproduce this page's numbered notation exactly: same melody, same bar lines, same rhythms.",
          "Spaces separate beats, | draws a bar line, - holds one extra beat, and 5_ means a beamed eighth note (two per beat). The tune uses only the digits 1, 2, 3, 4, 5 and 6, with eighth-note pairs only in the fifth and sixth phrases — everything else is a plain quarter note or a held note.",
        ],
        notation: "1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - | 5_ 6_ 5_ 4_ 3 1 | 5_ 6_ 5_ 4_ 3 1 | 2 5 1 - | 2 5 1 -",
      },
      {
        heading: "五线谱对照（C 大调 · 4/4）",
        body: [
          "The two panels above — Numbered Notation and Staff Notation — are rendered from the same parsed data, so they are guaranteed to agree. In the C-major staff view, digit 1 sits on the first ledger line below the staff (middle C), 3 on the first line (E), and 5 on the second line (G); the eighth-note pairs in phrases five and six appear as beamed groups of two.",
          "Hover any note to highlight its twin in the other notation: the 5_ 6_ 5_ 4_ run lights up in both views at once, so you can see exactly how an underline in jianpu becomes a beam in staff notation.",
        ],
      },
      {
        heading: "逐句英文歌词与音符对齐",
        body: [
          "Every syllable gets exactly one note. Phrase one: Lit-tle-ti-gers over 1 2 3 1. Phrase two repeats it. Phrase three: Run-so-fast over 3 4 5, with the held 5 carrying the last syllable an extra beat. Phrases five and six: Tell-me-where-you're-go-ing — six syllables over the six notes 5_ 6_ 5_ 4_ 3 1, which is why the eighth notes are there.",
          "The lyric line is typed with single spaces between syllables and | between measures, mirroring the notation string; the parser assigns syllables to notes in order. Paste the notation block above together with the lyric line and the English text appears under both the numbered and staff renderers.",
        ],
      },
      {
        heading: "音域与演唱难点",
        body: [
          "The melody spans 1 to 6 in C major — middle C to A, a major sixth — with no octave dots, so it sits comfortably for most children's and beginner voices. The only 6s are the peak of the fifth and sixth phrases, reached by step, not by leap.",
          "The real difficulty is rhythmic, not melodic: phrases five and six pack six notes (four eighths plus two quarters) into one 4/4 measure each. Clap the eighth-note run slowly — 5 6 5 4 as even half-beats — before singing it at tempo 100. Everything else is an even quarter-note pulse.",
        ],
      },
      {
        heading: "换调示例：C 调到 G 调的数字变化",
        body: [
          "Numbered notation is movable-do, so the digits never change — only the key does. Opening phrase in C major (1 = C): 1 2 3 1, which sounds C–D–E–C. Switch the converter to G major (1 = G) and the same digits sound G–A–B–G — a perfect fifth higher, ideal if C feels too low.",
          "Nothing in the pasted string moves. The staff simply redraws with one sharp in the key signature, and the whole melody shifts up five scale steps. The same is true for D, F or Bb — pick the key that fits the singer.",
        ],
      },
      {
        heading: "用转换器自己改调、改速度",
        body: [
          "Step 1 — copy: select and copy the full notation block shown in the first section above. Step 2 — paste: open /convert and paste the block into the input box; the score renders as you type and matches this page exactly. Step 3 — reproduce and adjust: switch the key from C to G (or any other key) and both the numbered and staff views transpose together in one step, exactly as in the C→G worked example above.",
          "You can also change the tempo (try 80 for practice, 120 for a lively run-through) and hover any note to see its twin in the other notation. Each view has its own download button, so you can export a PNG of the numbered notation, the staff notation, or both — no payment or account needed.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I type the underlined eighth notes in 5_ 6_ 5_ 4_?",
        a: "Type an underscore directly after the digit: 5_ is an eighth note, and a double underscore (6__) would be a sixteenth note. In Two Tigers only phrases five and six use them — four eighth notes 5_ 6_ 5_ 4_ followed by two quarter notes 3 1, all inside one 4/4 measure.",
      },
      {
        q: "How do I type a low-octave dot, like a low 7?",
        a: "Add a comma after the digit: 7, means the 7 one octave below the home octave (a dot below the number in printed jianpu), and 7' with an apostrophe means one octave above. Two Tigers never leaves the home octave, so its pasteable block contains no commas or apostrophes — but the converter accepts them if you transpose other songs.",
      },
      {
        q: "Is 'Two Tigers' the same melody as 'Frère Jacques' / 'Brother John'?",
        a: "Yes. 两只老虎 borrows the tune of the French round Frère Jacques, so any jianpu or sheet music for one works for the other — only the lyrics and language differ. The digits 1 2 3 1 | 1 2 3 1 | 3 4 5 - are identical in both versions.",
      },
      {
        q: "Why does my pasted lyric line drift out of alignment?",
        a: "Each measure needs the syllables that match its note count: three syllables for 3 4 5 phrases, six for the 5_ 6_ 5_ 4_ 3 1 phrases, four elsewhere. Keep single spaces between syllables and | between measures, exactly as in the lyric line above, and the parser will place every syllable under the right note.",
      },
    ],
  },
  {
    slug: "jasmine-flower",
    title: "Jasmine Flower",
    titleZh: "茉莉花",
    composer: "Traditional",
    key: "F",
    time: "4/4",
    tempo: 80,
    notation: "3 3_5_ (6_1'_) 1'_6_ | 5 (5_6_) 5 - |\n3 3_5_ (6_1'_) 1'_6_ | 5 (5_6_) 5 - |\n5 5 5 (3_5_) | 6 6 5 - |\n3 (2_3_) 5 (3_2_) | 1 (1_2_) 1 - ||",
    lyrics: "好 一 朵 美 丽 的 | 茉 莉 花 |\n好 一 朵 美 丽 的 | 茉 莉 花 |\n芬 芳 美 丽 | 满 枝 丫 |\n又 香 又 白 | 人 人 夸",
    measuresPerRow: 2,
    status: "Public Domain",
    tags: ["folk", "chinese", "intermediate"],
  },
];

export function getSongBySlug(slug: string): Song | undefined {
  return SONGS.find((s) => s.slug === slug);
}

export function getAllSlugs(): string[] {
  return SONGS.map((s) => s.slug);
}
