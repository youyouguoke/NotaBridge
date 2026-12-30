# /convert Alignment Renderer Audit

Scope: `app/convert/page.tsx`, `app/zh/convert/page.tsx`, `components/music/Converter.tsx`, `components/music/AlignedStaffComparison.tsx`, `components/music/JianpuRenderer.tsx`, `components/music/StaffRenderer.tsx`, `components/music/AlignedStaffRenderer.tsx`, `lib/music-engine/render/layout.ts`, `lib/music-engine/render/musicxml.ts`, `lib/music-engine/parser/parser.ts`. No code changes were made.

## 1. How jianpu rows and staff rows are paired

- `Converter` parses the textarea with `parseJianpuWithErrors` after `closeMeasuresOnNewlines` inserts `|` at line boundaries that are not already closed. The parser keeps one measure per `|` / newline boundary, in order.
- **`source` is the single line-break authority.** Both renderers receive the raw notation string as the `source` prop. `nonEmptySourceLines(source)` trims and drops empty lines; `sourceLineRowGroups(source, measureCount)` returns one group of measure indices per non-empty line (`measuresInSourceLine` counts `|`-separated sections per line). A line whose counts do not sum to the parsed measure count gets the remainder appended to its last line (`assignMeasureIndices`), so no measure is dropped.
- Jianpu: `JianpuRenderer` re-slices the score with `splitScoreBySourceLines` (`scoreRowsForInputLines`), producing exactly one SVG `<g data-testid="jianpu-row" data-line-index="i">` per non-empty line. Staff: `StaffRenderer` computes `rowCount` from `nonEmptySourceLines(source).length` and forwards `source` to `AlignedStaffRenderer`, which calls `splitScoreBySourceLines` + `lineMusicXMLDocuments` to engrave **one self-contained MusicXML document / one OSMD instance / one single-staffline system per non-empty line** (`data-testid="osmd-staff-line"`, `data-line-index`).
- Therefore row i of jianpu and row i of staff own the same `measureIndices`; DOM attributes (`data-line-index`, `data-measure-indices`, `data-source-line`) let the hourly recheck verify the pairing without OCR.
- In Compare view (`AlignedStaffComparison`), the jianpu-derived groups (`computeScoreLayout(...).rows.map(r => r.measureIndices)`) are additionally passed as `rowGroups` to `StaffRenderer`, and `source` is also passed — both resolve to the same per-line split, so a measure can never move rows between notations.

## 2. How barline x-coordinates are computed per column

- Jianpu (`layout.ts`): `computeScoreLayout` gives every row `innerWidth = width - LEFT_MARGIN - RIGHT_MARGIN`. `beatsPerMeasure × max measures-per-row` gives `beatsPerRow`; `beatWidth = innerWidth / beatsPerRow`; each measure is `offsetX = mIdx × measureWidth` with `measureWidth = beats × beatWidth`, so **barlines in jianpu sit at `LEFT_MARGIN + mIdx × measureWidth` within every row — evenly spaced and identical across rows and columns**. The row-final `Barline` at `measure.width` closes each row; the final row draws a heavy end bar.
- Staff: `AlignedStaffRenderer` emits equal proportional MusicXML measure widths via `equalMeasureWidths(n)` (`1/n` each), converted with `width="measureWidth / PX_PER_TENTH"` (`STAFF_PX_PER_TENTH = 10`). OSMD honors these widths (`StretchLastSystemLine = false` keeps the last measure from stretching, `RenderSingleHorizontalStaffline = true` forbids extra systems), so staff barlines also land at evenly spaced positions with the same per-measure proportions as the jianpu layout. OSMD stretches each single-measure-group system to the shared container width, so both notations share one measured pixel `width` (`notationWidth` = measured line-box width in the converter's `perInputLine` mode; no pixel minWidth).

### Hourly coordinate recheck measurement criteria

For each row i and column m:
1. `data-staff-rows` on `[data-testid="staff-aligned"]` equals `data-jianpu-rows` on the jianpu SVG, and equals the count of non-empty input lines (3 for the three-line check).
2. Per-row `data-measure-indices` match between `[data-testid="jianpu-row"]` and `[data-testid="osmd-staff-line"]`.
3. Jianpu barline x: vertical `<line>` elements with `stroke="#1F2937"`, `strokeWidth=2.5`, `y1=6`, `y2=114` inside each row group. Column m of row i must be at x = `LEFT_MARGIN(24) + m × measureWidth` (±2px after CSS scaling to viewBox width). Compare the scaled SVG widths: both panels render into the same measured `notationWidth` box.
4. Staff barline x: read each OSMD SVG's `data-natural-width` / viewBox and locate vertical barline glyph positions; proportionally, the m-th internal barline must sit at fraction `m / measuresInRow` of the engraved content width (±3% tolerance), identical across rows.
5. No truncation: neither SVG's container clips content (`overflow-hidden` boxes must not show horizontal scroll; jianpu `viewBox` height equals `layout.height`; OSMD `aspectRatio` width/height consistent with `data-natural-height`).

## 3. Do Compare and Staff tabs share identical staff rendering input?

**Yes — definitively identical.** Both go through `StaffRenderer` → `AlignedStaffRenderer` with the same `ScoreAST` (one `parseJianpu` call in `AlignedStaffComparison`'s `score` memo, fed from the same `song.notation`/converter source), the same `source` string, the same per-line split functions (`splitScoreBySourceLines` → `lineMusicXMLDocuments`), the same `equalMeasureWidths` widths, and the same OSMD options. The Staff tab passes `rowGroups` (converter `inputRowGroups`) but `AlignedStaffRenderer` only uses that as a fallback when no `source` lines exist; with `source` present the per-line documents are byte-for-byte the same path. Compare additionally renders `JianpuRenderer` beside it; the staff half is the same component stack as the Staff tab. OSMD instances are per-line and independently engraved, but the input MusicXML documents and options are identical, so engraving geometry matches.

## 4. Can 'Instr. P1' or similar part-name text reach /convert markup?

**No code path can render 'Instr. P1' (or any part-name text) on /convert.**

- The MusicXML generator (`generateMusicXML` in `musicxml.ts`) emits `<part-name></part-name>` — an **empty** part name for P1 — and no `<work>`, `<movement-title>`, or `<credit>` elements. Even if OSMD were asked to draw part names, the name string is empty.
- OSMD is constructed once, in `AlignedStaffRenderer.OsmdStaffLine`, with `drawPartNames: false` (plus `drawTitle`, `drawSubtitle`, `drawComposer`, `drawLyricist` all false). `StaffRenderer` has no OSMD instance of its own; both Staff and Compare tabs use this single construction site, so the option covers both.
- No other component on /convert renders part/instrument labels: the jianpu SVG draws only key/meter/tempo text, numbers, symbols, and lyrics; page copy contains no part-name strings. A repository-wide search of the read files finds the string `Instr. P1` only inside explanatory code comments, never in emitted markup or OSMD option values.

## Suspected defects

None found in the audited path. Minor observations (not defects): (a) OSMD engraving spacing within a measure is OSMD's own, so intra-measure note positions intentionally differ from jianpu — alignment criteria are defined on barlines and row pairing only; (b) if a source line's `|`-section count disagrees with the parsed measure count, the surplus measures attach to the last line, which is the documented recovery behavior rather than an alignment bug.
