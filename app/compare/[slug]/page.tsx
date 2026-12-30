import { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { getSongBySlug, getAllSlugs, SONGS, Song } from "@/lib/songs";
import AlignedStaffComparison from "@/components/music/AlignedStaffComparison";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  if (!song) return {};
  return {
    title: `${song.title} - Numbered & Staff Notation | NotaBridge`,
    description: `See ${song.title} in numbered notation and staff notation side-by-side. ${song.composer}, ${song.key} Major, ${song.time}.`,
    alternates: {
      canonical: `/compare/${slug}`,
    },
  };
}

const JASMINE_NOTATION =
  "3 3_5_ (6_1'_) 1'_6_ | 5 (5_6_) 5 - |\n3 3_5_ (6_1'_) 1'_6_ | 5 (5_6_) 5 - |\n5 5 5 (3_5_) | 6 6 5 - |\n3 (2_3_) 5 (3_2_) | 1 (1_2_) 1 - ||";

const JASMINE_FAQ = [
  {
    q: "What do the parentheses around groups like (6_1'_) mean?",
    a: "They mark sixteenth-note pairs: the underscore halves each note value, so 6_ and 1'_ each last a quarter of a beat. The apostrophe on 1' is the octave dot — that note sits one octave above the home octave.",
  },
  {
    q: "Why is this song listed as F major?",
    a: "Traditional songbooks print 茉莉花 with 1 = F. Because numbered notation is movable-do, the digits stay identical in any key; only the pitch that 1 lands on changes. Pick F in the converter to match the printed original.",
  },
  {
    q: "Is Jasmine Flower a good second song after Twinkle Twinkle?",
    a: "Yes, with one caveat. It uses the same scale-degree digits 1–6, but its rhythm mixes quarter, eighth and sixteenth notes, and it reaches above the home octave with 1'. Practice the rhythm slowly first, then add the octave jump.",
  },
  {
    q: "Can I export both notations as images?",
    a: "Yes. The converter on the /convert page gives the numbered view and the staff view their own download buttons, so you can save a jianpu PNG and a staff PNG of Jasmine Flower separately.",
  },
];

const MARY_NOTATION =
  "3 2 1 2 | 3 3 3 - | 2 2 2 - | 3 5 5 - |\n3 2 1 2 | 3 3 3 3 | 2 2 3 2 | 1 - - - ||";

const TWO_TIGERS_LINK_TEXT = "two tigers 两只老虎 简谱与五线谱对照";

function TwoTigersLink() {
  return (
    <Link href="/compare/two-tigers" prefetch={false} className="text-primary hover:underline">
      {TWO_TIGERS_LINK_TEXT}
    </Link>
  );
}

function MaryGuide() {
  return (
    <section className="space-y-12 mt-12">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Full C-major numbered notation, pasteable</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          This is the whole tune in C major (1 = C), 4/4, tempo 100. Copy the block below, open the converter, paste it, and you will reproduce this page&apos;s score exactly — same melody, same bar lines, same rhythms.
        </p>
        <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{MARY_NOTATION}</pre>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Spaces separate beats, <code className="font-mono">|</code> draws a bar line, and <code className="font-mono">-</code> holds one extra beat. The tune uses only the digits 1, 2, 3 and 5 — no underscores, no octave dots — so it pastes and parses with zero surprises. For another beginner tune that adds eighth-note runs and a C→G transposition walkthrough, read the <TwoTigersLink /> page.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Word-for-word lyric alignment</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Every syllable gets exactly one note: <em>Mar-y-had-a-lit-tle-lamb</em> is eight syllables over the eight notes of the first two measures. The lyric lines are typed with single spaces between syllables and <code className="font-mono">|</code> between measures, mirroring the notation string, and the parser assigns syllables to notes in order. Paste the notation and the lyric line together and the text appears under both the numbered and staff renderers.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Range &amp; difficulty: why it is a first song</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The melody spans only 1 to 5 in C major — C to G, a perfect fifth — with no octave dots and no 4, 6 or 7. Every rhythm is a quarter note or a held half/whole note, so there is nothing faster than one note per beat. That narrow range and even rhythm are exactly why music teachers use this tune as a first reading exercise in both numbered and staff notation.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Transposition worked example: C to G</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Numbered notation is movable-do, so the digits never change — only the key does. Opening phrase in C major (1 = C): <code className="font-mono">3 2 1 2 | 3 3 3 -</code>, which sounds E–D–C–D, E–E–E. Switch the converter to G major (1 = G) and the same digits sound B–A–G–A, B–B–B — a perfect fifth higher. Nothing in the pasted string moves; the staff simply redraws with one sharp in the key signature.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Paste it into the converter: 3 steps</h2>
        <ol className="list-decimal pl-5 space-y-2 text-base text-on-surface-variant leading-relaxed">
          <li>Copy the notation block above, open <Link href="/convert" prefetch={false} className="text-primary hover:underline">/convert</Link>, and paste it into the input box — the score renders as you type.</li>
          <li>Switch the key from C to G (or any other key) and watch both the numbered and staff views transpose together; hover a note to see its twin in the other notation.</li>
          <li>Download whichever view you want as a PNG — the numbered and staff renderers each have their own export button.</li>
        </ol>
        <div className="flex justify-start">
          <Link
            href="/convert" prefetch={false}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Open Mary Had a Little Lamb in the converter
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>
    </section>
  );
}

const TWINKLE_NOTATION =
  "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - | 5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - | 1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -";

function TwinkleGuide() {
  return (
    <section className="space-y-12 mt-12">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">The twinkle twinkle little star notes, answer first</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The complete twinkle twinkle little star notes in <strong className="text-on-surface">numbered notation</strong> are the twelve measures shown in the panel above: <code className="font-mono">1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -</code> and its repeats, in C major (1 = C), 4/4, at q=72. In <strong className="text-on-surface">staff notation</strong> the same melody spans middle C up to A, with the phrase-ending notes drawn as half notes. You do not need to read further to act: open the <Link href="/convert" prefetch={false} className="text-primary hover:underline">/convert converter</Link>, paste the block below, and the staff score renders as you type; then open the <Link href="/key-finder" prefetch={false} className="text-primary hover:underline">/key-finder</Link> if you want to check a recording against C major. The detailed answers — worked example, symbol table, range, misreads and counting — follow below the tool links.
        </p>
        <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{TWINKLE_NOTATION}</pre>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">第一句 1 1 5 5 6 6 5- 逐音读谱（工作实例）: note by note, from input to checked output</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Take the input exactly as typed — <code className="font-mono">1 1 5 5 | 6 6 5 -</code> — and read it in two passes. First pass, pitch: with the key mark 1 = C, the digits map to the <strong className="text-on-surface">letter names</strong> C, C, G, G, then A, A and G. Sing them as do, do, sol, sol, la, la, sol — that is <em>Twin-kle twin-kle lit-tle star</em>, one syllable per note. Second pass, rhythm: each bare digit is a quarter note worth one beat, spaces separate beats, the vertical bar draws the bar line after four beats, and the dash in <code className="font-mono">5 -</code> holds that G for one extra beat, so the second measure ends with a two-beat half note and the phrase lands exactly on eight beats of 4/4.
        </p>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Now check the output. Paste the line into the /convert input box and the staff notation draws C C G G A A G in the same order — digit 1 sits on the ledger line below the staff (middle C), 5 on the second line (G), and the held G appears as an open half notehead. Hover any note and its twin highlights in the other notation, so you can verify the numbered and staff views agree note for note. If your spoken rhythm filled four beats per measure and the staff shows the same noteheads, you have read this phrase correctly; that two-pass-plus-check routine is all you need for the remaining five phrases, which repeat the same patterns.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">每个记号在本曲里的实例: every symbol, with a real instance from this melody</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Twinkle Twinkle uses a deliberately small set of numbered-notation marks, and every one of them appears in the pasted block above. The digits <code className="font-mono">1 2 3 4 5 6</code> are scale degrees: in C major they sound C D E F G A — for example the <code className="font-mono">4 4 3 3</code> of the third measure sounds F F E E on <em>up a-bove the</em>. The space between tokens separates beats: <code className="font-mono">1 1</code> is two quarter notes, not one long token. The bar line <code className="font-mono">|</code> appears after every four beats, twelve times in the block, splitting the verse into 4/4 measures. The dash <code className="font-mono">-</code> appears exactly once per two-measure phrase — in <code className="font-mono">6 6 5 -</code>, <code className="font-mono">2 2 1 -</code>, <code className="font-mono">3 3 2 -</code> — each time holding the final syllable of a lyric line for two beats.
        </p>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Just as instructive are the symbols this tune does <em>not</em> use. There are no underscores (so no eighth or sixteenth notes — nothing faster than one note per beat), no apostrophe or comma octave dots (the melody never leaves the home octave), no dots for dotted rhythms, and no 0 rests. If a transcription of Twinkle Twinkle shows you an underline or an octave dot, it is a different arrangement. The converter&apos;s collapsible Syntax Guide lists all accepted symbols while you type, and anything it cannot parse is reported in the red error box above the score.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">高音点与音域：旋律为什么停在中间</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The whole melody spans 1 to 6 — middle C to A, a major sixth — and never goes further, which is why it needs no octave dots at all. The highest note, 6 (A), occurs only at the top of the first, fourth and final phrases, and it is always reached by step from 5, never by leap. In the staff notation view this range sits comfortably on and just above the five lines: 1 on the ledger line below the staff, 6 in the fourth space. Because the range is narrow and centred, the tune suits children&apos;s voices and most adult ranges without transposition; if it ever feels low or high, switch the key in the converter — the digits stay identical under movable-do and only the staff redraws.
        </p>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The absence of octave dots is worth pausing on, because it tells you what to watch for in other songs: whenever a melody like Jasmine Flower climbs above the home octave, a dot appears (typed as <code className="font-mono">1&apos;</code>), and the note moves up one full octave on the staff. Twinkle Twinkle never triggers that rule, so every notehead in its staff rendering sits inside one contiguous register — a good visual confirmation that you transcribed or pasted it correctly.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">常见读错与排错</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Misreading one: assuming 1 is always C. The digits are movable-do; under 1 = G the identical block sounds a whole step higher. Always read the key mark first, and if you are checking against a recording, the key finder will name the likely key before you choose it in the converter. Misreading two: treating the dash as a separate note. <code className="font-mono">5 -</code> is one pitch, G, held for two beats — not two notes; on the staff it is a single open half notehead. Misreading three: dropping a bar line when copying, which leaves a measure with five beats and pushes every lyric syllable after it out of place. Count the tokens between bars — four per measure here (the held note counts as its digit plus its dash) — and the alignment stays intact.
        </p>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Fixing errors in the tool is direct. The converter parses continuously as you type and lists anything unreadable in the red error box above the score, naming the offending token so you can correct it in place. If the staff shows a note in the wrong octave, check for a stray apostrophe or comma; if the rhythm looks wrong, check that the underscores or dashes in your paste match the block above, which contains dashes only. When the two views disagree, trust the error box: both renderers draw from the same parsed data, so a mismatch is almost always an input typo, not a rendering bug.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">q=72 和 4/4 在这里怎么数</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          4/4 means four quarter-note beats per measure, and at q=72 one of those beats lasts 72 divided by 60, or 1.2 seconds — a relaxed, singable pace for the twinkle twinkle little star notes. To feel it, count <em>one-two-three-four</em> at that speed and place one digit per count: <em>Twin</em>(1) <em>kle</em>(1) <em>twin</em>(5) <em>kle</em>(5) fills measure one; <em>lit</em>(6) <em>tle</em>(6) <em>star</em>(5–held for counts three and four) fills measure two. Every dash doubles a count, so the phrase-ending notes always take two counts and every measure totals exactly four.
        </p>
        <p className="text-base text-on-surface-variant leading-relaxed">
          In the converter the tempo field sets this number; keep it at 72 to match this page, or slow it to 50–60 while learning the rhythm and bring it back up. The staff notation itself does not change with tempo — tempo affects playback feel and the printed marking, not the pitches or durations — so adjusting it is a practice aid, not a rewrite. Counting aloud per measure, checking that each bar holds four beats, is the single fastest way to catch a dropped token before pasting.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">从读到弹：把简谱块粘进 /convert 渲染成五线谱</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The block at the top of this guide is fully editable — it is the real input the page&apos;s score is rendered from, so you can reproduce or modify it. Three steps: copy the block, open <Link href="/convert" prefetch={false} className="text-primary hover:underline">/convert</Link> and paste it into the input box (the score renders as you type, with the Numbered, Staff and Compare tabs showing the same music in both systems); set the key to C, the time to 4/4 and the tempo to 72 to match this page exactly; then hover notes to confirm the digit-to-notehead mapping and download either view as a PNG. To finish, drop a recording of your own singing or playing into the <Link href="/key-finder" prefetch={false} className="text-primary hover:underline">/key-finder</Link> — it analyzes the audio locally in your browser and reports the most likely key — and check that it confirms C major for your rendition of Twinkle Twinkle.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Where to go next</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Once you can read Twinkle Twinkle in both notations, the next beginner step is <TwoTigersLink />: it stays in C major, adds eighth-note runs in the middle phrases, and walks through a C→G transposition with a paste-ready jianpu block you can run through the converter.
        </p>
      </section>
    </section>
  );
}

function JasmineFlowerGuide() {
  const otherSongs = SONGS.filter((s) => s.slug !== "jasmine-flower");
  return (
    <section className="space-y-12 mt-12">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Jasmine Flower: a Jiangsu folk song, mostly pentatonic</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          《茉莉花》 (Molihua) is one of the best-known Chinese folk songs, collected in the Jiangsu region and sung across the world since the eighteenth century. Its melody is essentially pentatonic: almost every note is one of the five core scale degrees, with the sixth (6) as the highest reach of the tune. Written in numbered notation the whole first verse fits in four short phrases of two measures each, which is why it is a favourite next step after beginner songs that stay strictly inside 1–5.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">The full numbered notation, ready to paste</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          This is the entire verse in F major (1 = F), 4/4, tempo 80. Copy the block below, switch to the converter, paste it, and you will reproduce this page's score exactly — same rhythm, same lyrics.
        </p>
        <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{JASMINE_NOTATION}</pre>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Spaces separate beats, <code className="font-mono">|</code> draws a bar line, <code className="font-mono">_</code> marks eighth notes, <code className="font-mono">__</code> sixteenth notes, <code className="font-mono">-</code> holds a beat, and the apostrophe in <code className="font-mono">1&apos;</code> raises the note one octave.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Staff notation rendered by the tool</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The two panels above — Numbered Notation and Staff Notation — are rendered from the same parsed data, so they are guaranteed to agree. Hover any note to highlight its twin in the other notation: the sixteenth-note pairs show up as beamed groups on the staff, and the <code className="font-mono">1&apos;</code> notes appear above the home octave with the F-major key signature applied.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Range and the numbers it uses</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The tune uses the digits 1, 2, 3, 5, 6 and the octave-raised <code className="font-mono">1&apos;</code>. Ignoring that single high note, the melody sits inside a pentatonic sixth from 1 to 6 — in F major that sounds from F to D. There are no 4s or 7s anywhere, which is what gives the song its pentatonic colour, and no low-octave dots either. In practice you only need to watch the short climb to <code className="font-mono">1&apos;</code> at the end of the first two phrases.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">One syllable, one note: how lyrics map</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Like most Chinese folk melodies, 茉莉花 sets exactly one syllable per note: 好 一 朵 美 丽 的 茉 莉 花 is eight syllables over eight notes. The lyric line is typed with single spaces between syllables and <code className="font-mono">|</code> between measures, mirroring the notation string, and the parser assigns syllables to notes in order. The paste-ready block above already includes the full lyric line in that format, so pasting the notation and the lyrics together produces the complete underlaid text.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Transpose it in the converter</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Open the converter, paste the notation, and change the key: the digits never move, but every pitch does. F → G lifts the whole melody a whole step; F → C drops it a perfect fourth to sit lower for young or beginner voices. The Compare tab shows numbered and staff views side-by-side, and each view has its own PNG download button.
        </p>
        <div className="flex justify-start">
          <Link
            href="/convert" prefetch={false}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Open Jasmine Flower in the converter
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">FAQ</h2>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
          {JASMINE_FAQ.map((item) => (
            <div key={item.q}>
              <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">More example songs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {otherSongs.map((s) => (
            <Link
              key={s.slug}
              href={`/compare/${s.slug}`} prefetch={false}
              className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm hover:border-[#2563EB] transition-colors"
            >
              <h3 className="text-lg font-semibold text-on-surface mb-1">
                {s.title}
                {s.titleZh ? ` · ${s.titleZh}` : ""}
              </h3>
              <p className="text-sm text-on-surface-variant">
                {s.composer} · {s.key} Major · {s.time}
              </p>
            </Link>
          ))}
          <Link
            href="/convert" prefetch={false}
            className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm hover:border-[#2563EB] transition-colors"
          >
            <h3 className="text-lg font-semibold text-on-surface mb-1">Transpose or export any of these</h3>
            <p className="text-sm text-on-surface-variant">Paste the numbered notation into the converter to change key, compare notations and download PNGs.</p>
          </Link>
        </div>
      </section>
    </section>
  );
}

const ODE_NOTATION =
  "3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3 2 2 - | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 1 1 -";

const ODE_FAQ = [
  {
    q: "What does the dash in 3 2 2 - mean?",
    a: "A dash after a digit holds that note one extra beat, so 2 - is a half note (two beats) in 4/4. Ode to Joy uses dashes only at the end of phrases four and eight — everything else is a plain quarter note, one digit per beat.",
  },
  {
    q: "Why is there no 6 or 7 in the Ode to Joy jianpu?",
    a: "The melody stays between 1 and 5 the whole way through — even the highest 5 is reached by step from 4. No octave dots, no 6, no 7: five digits are enough to sing the entire tune, which is exactly why it is used as a first reading exercise.",
  },
  {
    q: "Is the English lyric line aligned note for note?",
    a: "Yes. Each measure carries exactly as many syllables as it has notes: four for the 3 3 4 5 phrases, three for the closing 3 2 2 - / 2 1 1 - phrases, with the dash holding the final syllable an extra beat. Keep single spaces between syllables and | between measures, and the parser places every syllable under the right note.",
  },
  {
    q: "How do I transpose the ode to joy numbered notation to another key?",
    a: "Paste the notation block above into the converter, then change the key. The digits never move — movable-do means only the pitch that 1 lands on changes. C → G lifts the whole melody a perfect fifth; the staff just redraws with one sharp in the key signature.",
  },
];

function OdeGuide() {
  return (
    <section className="space-y-12 mt-12">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Paste-ready Ode to Joy numbered notation: C major, 4/4, q=120</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          This is the ode to joy numbered notation in C major (1 = C), 4/4, tempo q=120 — the famous melody from Beethoven&apos;s Ninth Symphony, known in Chinese as 欢乐颂. Copy the block below, open the converter, paste it, and you will reproduce this page&apos;s score exactly — same melody, same bar lines, same rhythms.
        </p>
        <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{ODE_NOTATION}</pre>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Spaces separate beats, <code className="font-mono">|</code> draws a bar line, and <code className="font-mono">-</code> holds one extra beat. This ode to joy jianpu uses only the digits 1, 2, 3, 4 and 5 — no underscores, no octave dots, no dotted rhythms — so it pastes and parses with zero surprises.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Staff notation comparison (C major · 4/4)</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The two panels above — Numbered Notation and Staff Notation — are rendered from the same parsed data, so they are guaranteed to agree. In the C-major staff view, digit 1 sits on the first ledger line below the staff (middle C), 3 on the first line (E), and 5 on the second line (G); every held note (<code className="font-mono">-</code>) appears as an open half notehead. Hover any note to highlight its twin in the other notation — the opening 3 3 4 5 lights up in both views at once.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Line-by-line lyrics against the numbers</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Every syllable gets exactly one note. Phrase one: <em>Joy-ful-joy-ful</em> over 3 3 4 5. Phrase two: <em>we-a-dore-Thee</em> over 5 4 3 2. Phrase four: <em>Lord-of-love</em> — three syllables over 3 2 2, with the held 2 carrying the last syllable an extra beat. The Chinese line 欢乐女神 · 圣洁美丽 maps syllable-for-syllable onto the same digits, one character per note.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Why beginners pick it: the melody never leaves 1–5</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          The tune spans 1 to 5 in C major — middle C to G, a perfect fifth — and never goes further. No octave dots, no 6 or 7, and the highest note is reached by step from 4, not by leap. The only mild challenge is keeping the brisk q=120 steady while singing; try 80–90 in the converter for practice, then bring it back up. Rhythmically everything is a quarter note or a held note.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Transpose example: the same tune in G major</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Numbered notation is movable-do, so the digits never change — only the key does. Opening phrase in C major (1 = C): <code className="font-mono">3 3 4 5</code>, which sounds E–E–F–G. Switch the converter to G major (1 = G) and the same digits sound B–B–C–D — a perfect fifth higher, ideal if C feels too low for the singer. Nothing in the pasted string moves; the staff simply redraws with one sharp (F#) in the key signature.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Convert it yourself in three steps</h2>
        <ol className="list-decimal pl-5 space-y-2 text-base text-on-surface-variant leading-relaxed">
          <li>Copy the notation block above, open <Link href="/convert" prefetch={false} className="text-primary hover:underline">/convert</Link>, and paste it into the input box — the score renders as you type.</li>
          <li>Switch the key from C to G (or any other key) and set your own tempo; both the numbered and staff views transpose together, with dual-score highlight when you hover a note.</li>
          <li>Download whichever view you want as a PNG — the numbered and staff renderers each have their own export button.</li>
        </ol>
        <div className="flex justify-start">
          <Link
            href="/convert" prefetch={false}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm py-2 px-6 rounded-lg transition-colors inline-flex items-center gap-2"
          >
            Open Ode to Joy in the converter
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Ode to Joy FAQ</h2>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
          {ODE_FAQ.map((item) => (
            <div key={item.q}>
              <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
              <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">Next in the song library</h2>
        <p className="text-base text-on-surface-variant leading-relaxed">
          Once you can read Ode to Joy in both notations, the next beginner step is <TwoTigersLink /> — it stays in C major and adds eighth-note runs in the middle phrases, with its own paste-ready jianpu block and C→G transposition walkthrough.
        </p>
      </section>
    </section>
  );
}

function SongGuide({ song }: { song: Song }) {
  const otherSongs = SONGS.filter((s) => s.slug !== song.slug);
  return (
    <section className="space-y-12 mt-12">
      {song.guideSections?.map((section) => (
        <section key={section.heading} className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">{section.heading}</h2>
          {section.body.map((paragraph, i) => (
            <p key={i} className="text-base text-on-surface-variant leading-relaxed">
              {paragraph}
            </p>
          ))}
          {section.notation && (
            <pre className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap break-words">{section.notation}</pre>
          )}
        </section>
      ))}
      {song.faq && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-on-surface">FAQ</h2>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-5">
            {song.faq.map((item) => (
              <div key={item.q}>
                <h3 className="text-lg font-semibold text-on-surface mb-1">{item.q}</h3>
                <p className="text-base text-on-surface-variant leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-on-surface">More example songs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {otherSongs.map((s) => (
            <Link
              key={s.slug}
              href={`/compare/${s.slug}`} prefetch={false}
              className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm hover:border-[#2563EB] transition-colors"
            >
              <h3 className="text-lg font-semibold text-on-surface mb-1">
                {s.title}
                {s.titleZh ? ` · ${s.titleZh}` : ""}
              </h3>
              <p className="text-sm text-on-surface-variant">
                {s.composer} · {s.key} Major · {s.time}
              </p>
            </Link>
          ))}
          <Link
            href="/convert" prefetch={false}
            className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm hover:border-[#2563EB] transition-colors"
          >
            <h3 className="text-lg font-semibold text-on-surface mb-1">Transpose or export any of these</h3>
            <p className="text-sm text-on-surface-variant">Paste the numbered notation into the converter to change key, compare notations and download PNGs.</p>
          </Link>
        </div>
      </section>
    </section>
  );
}

export default async function CompareDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  if (!song) notFound();

  return (
    <>
      <Header />
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-4 md:px-16 py-8">
        <div className="flex flex-col gap-4 mb-6">
          <Link href="/compare" prefetch={false} className="text-sm font-medium text-secondary hover:text-primary w-fit inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Library
          </Link>
          <h1 className="text-3xl font-semibold text-on-surface">{song.title}</h1>
          {song.titleZh && <p className="text-lg text-secondary">{song.titleZh}</p>}
          <p className="text-base text-on-surface-variant">
            {song.composer} · {song.key} Major · {song.time} · q={song.tempo}
          </p>
          {slug === "twinkle-twinkle-little-star" && (
            <p className="text-base text-on-surface-variant">
              Short version: the melody is 1 1 5 5 6 6 5- in numbered notation — C C G G A A G in letter names — and the guide below takes you from reading each digit to a checked staff score. Paste the notation block into the converter to follow along.
            </p>
          )}
        </div>

        <AlignedStaffComparison song={song} locale="en" measuresPerRow={song.measuresPerRow} />

        {slug === "mary-had-a-little-lamb" && <MaryGuide />}
        {slug === "twinkle-twinkle-little-star" && <TwinkleGuide />}
        {slug === "jasmine-flower" && <JasmineFlowerGuide />}
        {slug === "ode-to-joy" && <OdeGuide />}
        {slug !== "ode-to-joy" && song.guideSections && <SongGuide song={song} />}
      </main>
      <Footer />
    </>
  );
}
