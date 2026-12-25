"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { ScoreAST } from "@/lib/music-engine/ast/types";
import {
  computeRowAssignments,
  DEFAULT_MEASURES_PER_ROW,
  nonEmptySourceLines,
} from "@/lib/music-engine/render/layout";
import AlignedStaffRenderer, {
  AlignedStaffRendererRef,
} from "@/components/music/AlignedStaffRenderer";

export interface StaffRendererRef {
  exportPng: () => Promise<string | null>;
}

export interface StaffRendererProps {
  score: ScoreAST;
  width?: number;
  measuresPerRow?: number;
  /** Library fallback only. Converter and compare pass `source`, which is the line-break authority. */
  rowGroups?: number[][];
  /** Notation textarea / song text. One staff row per non-empty line. */
  source?: string;
  hoveredNoteId?: string | null;
  onHover?: (id: string | null) => void;
}

/**
 * Staff and Compare intentionally share this exact engraving path. The
 * aligned renderer creates one OpenSheetMusicDisplay instance per non-empty
 * source line; there is no hand-drawn staff or alternate notation fallback.
 * This component owns no OSMD instance of its own — part names ("Instr. P1")
 * are hidden once, in the shared OSMD options in AlignedStaffRenderer via
 * drawPartNames: false, and that single setting covers the Staff tab too.
 */
const StaffRenderer = forwardRef<StaffRendererRef, StaffRendererProps>(
  function StaffRendererInner(
    { score, width = 720, measuresPerRow, rowGroups, source, hoveredNoteId, onHover },
    ref
  ) {
    const alignedRef = useRef<AlignedStaffRendererRef>(null);

    const rowCount = useMemo(() => {
      const sourceRows =
        typeof source === "string" ? nonEmptySourceLines(source).length : 0;
      if (sourceRows > 0) return sourceRows;
      const measureCount = score.measures?.length ?? 0;
      if (measureCount === 0) return 0;
      if (rowGroups && rowGroups.length > 0) return rowGroups.length;
      return computeRowAssignments(
        measureCount,
        measuresPerRow || DEFAULT_MEASURES_PER_ROW
      ).length;
    }, [score, source, rowGroups, measuresPerRow]);

    useImperativeHandle(
      ref,
      () => ({
        exportPng: () => alignedRef.current?.exportPng() ?? Promise.resolve(null),
      }),
      []
    );

    return (
      <div
        style={{
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          minHeight: rowCount > 0 ? 96 : 0,
          contain: "inline-size",
        }}
        className="bg-white rounded-lg border border-outline-variant/20 w-full min-w-0 max-w-full overflow-hidden"
        data-testid="staff-osmd"
        data-staff-rows={rowCount}
      >
        <AlignedStaffRenderer
          ref={alignedRef}
          score={score}
          width={Math.max(1, width)}
          measuresPerRow={measuresPerRow}
          rowGroups={rowGroups}
          source={source}
          hoveredNoteId={hoveredNoteId}
          onHover={onHover}
        />
      </div>
    );
  }
);

export default StaffRenderer;
