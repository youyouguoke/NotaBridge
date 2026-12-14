"use client";

interface SymbolPanelProps {
  onInsert: (char: string) => void;
  locale?: "en" | "zh";
}

interface SymbolItem {
  char: string;
  label: string;
  /** Text actually inserted when clicked; defaults to char. */
  insert?: string;
}

interface SymbolGroup {
  title: string;
  items: SymbolItem[];
}

const EN_GROUPS: SymbolGroup[] = [
  {
    title: "Notes",
    items: [
      { char: "1", label: "Insert note 1" },
      { char: "2", label: "Insert note 2" },
      { char: "3", label: "Insert note 3" },
      { char: "4", label: "Insert note 4" },
      { char: "5", label: "Insert note 5" },
      { char: "6", label: "Insert note 6" },
      { char: "7", label: "Insert note 7" },
      { char: "0", label: "Insert rest" },
    ],
  },
  {
    title: "Octave",
    items: [
      { char: "'", label: "Insert high octave dot" },
      { char: ",", label: "Insert low octave dot" },
    ],
  },
  {
    title: "Rhythm",
    items: [
      { char: "_", label: "Insert duration line (shorter note)" },
      { char: "-", label: "Insert duration dash (longer note)" },
      { char: ".", label: "Insert dotted note" },
    ],
  },
  {
    title: "Structure",
    items: [{ char: "|", label: "Insert bar line", insert: " | " }],
  },
];

const ZH_GROUPS: SymbolGroup[] = [
  {
    title: "音符",
    items: [
      { char: "1", label: "插入音符 1" },
      { char: "2", label: "插入音符 2" },
      { char: "3", label: "插入音符 3" },
      { char: "4", label: "插入音符 4" },
      { char: "5", label: "插入音符 5" },
      { char: "6", label: "插入音符 6" },
      { char: "7", label: "插入音符 7" },
      { char: "0", label: "插入休止符" },
    ],
  },
  {
    title: "八度",
    items: [
      { char: "'", label: "插入高八度点" },
      { char: ",", label: "插入低八度点" },
    ],
  },
  {
    title: "节奏",
    items: [
      { char: "_", label: "插入减时线（更短音符）" },
      { char: "-", label: "插入延长线（更长音符）" },
      { char: ".", label: "插入附点" },
    ],
  },
  {
    title: "结构",
    items: [{ char: "|", label: "插入小节线", insert: " | " }],
  },
];

export default function SymbolPanel({ onInsert, locale = "en" }: SymbolPanelProps) {
  const groups = locale === "zh" ? ZH_GROUPS : EN_GROUPS;

  return (
    <div
      className="flex flex-wrap gap-x-6 gap-y-2 bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-3"
      role="group"
      aria-label={locale === "zh" ? "简谱符号面板" : "Numbered notation symbols"}
    >
      {groups.map((group) => (
        <div key={group.title} className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-on-surface-variant whitespace-nowrap">
            {group.title}
          </span>
          <div className="flex flex-wrap gap-1">
            {group.items.map((item) => (
              <button
                key={item.label}
                type="button"
                aria-label={item.label}
                onClick={() => onInsert(item.insert ?? item.char)}
                className="min-w-[2rem] h-8 px-2 inline-flex items-center justify-center bg-surface-container-lowest border border-outline-variant/50 rounded font-mono text-sm font-semibold text-on-surface hover:bg-surface-container-high hover:border-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
              >
                {item.char}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
