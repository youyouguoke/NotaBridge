export interface LessonLink {
  href: string;
  label: string;
  labelZh: string;
}

export interface LessonSection {
  heading: string;
  paragraphs: string[];
  headingZh?: string;
  paragraphsZh?: string[];
  link?: LessonLink;
}

export interface Lesson {
  slug: string;
  title: string;
  titleZh: string;
  description: string;
  descriptionZh: string;
  content: LessonSection[];
  contentZh: LessonSection[];
  cta?: { heading: string; body: string; href: string; buttonLabel: string; headingZh?: string; bodyZh?: string; buttonLabelZh?: string };
}

export const LESSONS: Lesson[] = [
  {
    slug: "jianpu",
    title: "What is Numbered Notation?",
    titleZh: "什么是简谱？",
    description: "Learn the basics of number-based music notation, widely used across Asia, and understand its foundational principles for sight-reading.",
    descriptionZh: "了解在亚洲广泛使用的数字记谱法基础，以及视奏的核心原则。",
    content: [
      {
        heading: "What is Numbered Notation?",
        paragraphs: [
          "Numbered Notation (also known as Jianpu 简谱) is a music notation system that uses numbers 1–7 to represent the seven notes of a major scale. It is especially popular across Asia and among learners who want a faster path to reading music.",
          "In Numbered Notation, the digit 1 always represents the tonic (the first note) of the key. For example, in C major, 1 = C, 2 = D, 3 = E, and so on.",
        ],
      },
      {
        heading: "The Number-to-Pitch Map",
        paragraphs: [
          "Here is the basic mapping in C major: 1 = C, 2 = D, 3 = E, 4 = F, 5 = G, 6 = A, 7 = B.",
          "Octave dots are placed above or below the number to show higher or lower octaves. A dot above means one octave higher; a dot below means one octave lower.",
        ],
      },
      {
        heading: "Why Use Jianpu?",
        paragraphs: [
          "Jianpu is compact, easy to type, and does not require drawing staff lines. That makes it ideal for quickly sharing melodies in chat messages, classrooms, or online forums.",
          "NotaBridge bridges Jianpu and standard staff notation, so you can convert your numbers into professional sheet music instantly.",
        ],
      },
    ],
    contentZh: [
      {
        heading: "什么是简谱？",
        paragraphs: [
          "简谱是一种用数字 1–7 表示自然大调七个音级的记谱法，在亚洲广泛使用，尤其适合希望快速入门音乐的学习者。",
          "在简谱中，数字 1 始终代表调式的主音（do）。例如在 C 大调中，1 = C，2 = D，3 = E，依此类推。",
        ],
      },
      {
        heading: "数字与音高对应关系",
        paragraphs: [
          "在 C 大调中，基本对应关系为：1 = C，2 = D，3 = E，4 = F，5 = G，6 = A，7 = B。",
          "通过在高音点（'）或低音点（,）来表示不同八度：一个高音点表示高一个八度，一个低音点表示低一个八度。",
        ],
      },
      {
        heading: "为什么使用简谱？",
        paragraphs: [
          "简谱紧凑、易于输入，不需要画五线谱，非常适合在聊天、课堂或论坛中快速分享旋律。",
          "谱桥连接简谱与标准五线谱，让你可以一键把数字谱转换为专业乐谱。",
        ],
      },
    ],
  },
  {
    slug: "numbered-vs-staff",
    title: "Numbered Notation vs Staff Notation",
    titleZh: "简谱与五线谱的区别",
    description: "Understand the fundamental differences between these two universal systems, and discover when to effectively utilize each.",
    descriptionZh: "理解两种通用记谱系统之间的根本差异，并了解何时更有效地使用它们。",
    content: [
      {
        heading: "Numbered Notation vs Staff Notation",
        paragraphs: [
          "Numbered Notation expresses pitch through scale degrees (1, 2, 3…), while Staff Notation uses a five-line staff with note heads to show exact pitch and rhythm.",
          "Staff notation is universal across Western music and required for reading classical scores, piano literature, and ensemble parts. Numbered notation is faster to write and more intuitive for singers and melodic instruments.",
        ],
      },
      {
        heading: "When to Use Each",
        paragraphs: [
          "Use Numbered Notation when you need a quick sketch of a melody, a teaching aid, or a song shared in text format.",
          "Use Staff Notation when you need precise rhythm, harmony, dynamics, and compatibility with standard music software and performers.",
        ],
      },
    ],
    contentZh: [
      {
        heading: "简谱与五线谱的区别",
        paragraphs: [
          "简谱用音阶级数（1、2、3…）表示音高，而五线谱通过五条平行线和音符的位置来精确表示音高与节奏。",
          "五线谱是西方音乐的通用语言，阅读古典乐谱、钢琴文献和乐队分谱时必不可少；简谱则更快速、更适合声乐和旋律乐器的入门学习。",
        ],
      },
      {
        heading: "何时使用哪种记谱法",
        paragraphs: [
          "如果你需要快速记录旋律、制作教学材料，或以文本形式分享歌曲，简谱是更好的选择。",
          "如果你需要精确的节奏、和声、力度，或与标准音乐软件和演奏者兼容，五线谱更合适。",
        ],
      },
    ],
  },
  {
    slug: "how-to-read",
    title: "How to Read Music Numbers",
    titleZh: "如何识读数字谱",
    description: "Dive deep into scale degrees, octave dots, rhythm marks, and expressive symbols that make up the language of numerical musical scores.",
    descriptionZh: "深入学习音阶级数、八度点、节奏标记和表情符号，掌握数字乐谱语言的构成。",
    content: [
      {
        heading: "How to Read Music Numbers",
        paragraphs: [
          "Each number from 1 to 7 represents a scale degree. In C major these are C, D, E, F, G, A, B. The key signature tells you which note is the tonic.",
          "Add ' (apostrophe) above a number to raise it one octave; add , (comma) below to lower it one octave. You can stack multiple dots for wider ranges.",
        ],
      },
      {
        heading: "Accidentals",
        paragraphs: [
          "Write # before a number to raise it by a semitone (sharp) and b to lower it (flat). For example, #4 raises the fourth scale degree by one semitone.",
        ],
      },
    ],
    contentZh: [
      {
        heading: "如何识读数字谱",
        paragraphs: [
          "数字 1–7 代表音阶中的各个音级。在 C 大调中分别是 C、D、E、F、G、A、B。调号决定了哪个音是主音。",
          "在高音数字后加 ' 可升高一个八度，加 , 可降低一个八度。多个点号可叠加，表示更大的音域跨度。",
        ],
      },
      {
        heading: "变化音",
        paragraphs: [
          "在数字前加 # 表示升高半音（升号），加 b 表示降低半音（降号）。例如 #4 表示将第四级音升高半音。",
        ],
      },
    ],
  },
  {
    slug: "rhythm",
    title: "Rhythm in Numbered Notation",
    titleZh: "简谱中的节奏",
    description: "Master the basic rhythmic values — quarter, eighth, half notes, rests, and dots — using simple Jianpu symbols.",
    descriptionZh: "使用简单的简谱符号掌握基本节奏时值：四分音符、八分音符、二分音符、休止符与附点。",
    content: [
      {
        heading: "Rhythm in Numbered Notation",
        paragraphs: [
          "A plain number like 1 is a quarter note by default. Add _ underneath to make it an eighth note (1_) or __ for a sixteenth note (1__).",
          "Add - after a number to extend its duration: 1- is a half note and 1-- is a whole note. A dot after the number (1.) adds half of the original value.",
        ],
      },
      {
        heading: "Rests and Barlines",
        paragraphs: [
          "The number 0 represents a rest. It follows the same duration rules as notes. Use the vertical bar | to separate measures.",
        ],
      },
    ],
    contentZh: [
      {
        heading: "简谱中的节奏",
        paragraphs: [
          "单独的数字如 1 默认是四分音符。在数字后加 _ 表示八分音符（1_），加 __ 表示十六分音符（1__）。",
          "在数字后加 - 可延长时值：1- 是二分音符，1-- 是全音符。数字后加 .（附点）表示增加原时值的一半。",
        ],
      },
      {
        heading: "休止符与小节线",
        paragraphs: [
          "数字 0 表示休止符，其时值规则与音符相同。使用竖线 | 分隔小节。",
        ],
      },
    ],
  },
  {
    slug: "reading-jianpu-symbols",
    title: "Reading Jianpu Symbol by Symbol",
    titleZh: "逐符号读懂简谱",
    description: "A guided read-through of a real numbered-notation phrase: pitch from 1–7 and octave dots, rhythm from underscores, dashes, dots and bar lines, a full Twinkle Twinkle practice, and a converter exercise to check yourself.",
    descriptionZh: "逐符号拆解一段真实简谱：用 1–7 和八度点读音高，用下划线、延音线、附点和小节线读节奏，附完整的《小星星》练习，并可在转换器中亲手验证。",
    content: [
      {
        heading: "One paragraph on what numbered notation is",
        paragraphs: [
          "Numbered notation — jianpu — writes a melody as scale degrees: the digits 1 through 7 stand for the seven notes of the major scale, and a key mark such as 1 = C decides which physical pitch each digit means. Everything else on the page is a small mark attached to a digit: dots above or below shift the octave, underscores shorten the note, dashes stretch it, a dot after it makes it dotted, 0 is silence, and vertical bars cut the line into measures. Once you can decode those five kinds of marks, you can read any simple jianpu line aloud.",
        ],
      },
      {
        heading: "Reading pitch: the digits 1–7 and the octave dots",
        paragraphs: [
          "Fix the key first. If the header says 1 = C, then 1 is C, 2 is D, 3 is E, 4 is F, 5 is G, 6 is A and 7 is B. In 1 = G the same digits mean G, A, B, C, D, E, F# — the pattern of intervals never changes, only the starting pitch does.",
          "Octave dots sit above or below a digit. A dot above raises the note one octave (the converter also accepts 1'), a dot below lowers it one octave (also written 1,), and two dots mean two octaves. So in C major, 3 is the E above middle C, 3' is the E an octave above that, and 3, drops into the octave below middle C.",
        ],
      },
      {
        heading: "Reading rhythm: underscores, dashes, dots and bar lines",
        paragraphs: [
          "A bare digit is a quarter note: 5 lasts one beat. One underline under the digit halves it — 5_ is an eighth note, 5__ a sixteenth. Dashes after a digit stretch it: 5 - is a half note and 5 - - a dotted-half-length three beats. A dot written after the digit makes it a dotted note: 5· is a dotted quarter, one and a half beats. The digit 0 is a rest and obeys all the same rules, and the vertical bar | is a bar line that divides measures without taking any time itself.",
        ],
      },
      {
        heading: "Numbered notation and staff notation compared",
        paragraphs: [
          "Every jianpu mark has a staff equivalent: octave dots become the note's vertical position on the staff, underlines become flags and beams, dashes become hollow noteheads, and 0 becomes a rest sign. We keep the full symbol-by-symbol comparison on the dedicated symbols reference page rather than repeating the table here — open it whenever you want the exact staff counterpart of a mark.",
        ],
        link: {
          href: "/numbered-notation-symbols",
          label: "Open the numbered notation symbols reference table",
          labelZh: "打开简谱符号对照表",
        },
      },
      {
        heading: "A real phrase, symbol by symbol",
        paragraphs: [
          "Take this line in C major, 4/4:  5_ 6_ 5_ 3_ | 5 - |",
          "First pass, pitch only, with 1 = C: 5 is G, 6 is A, 3 is E. Second pass, rhythm: each of the first four digits carries one underline, so they are eighth notes — G A G E filling the first half of the bar; the bar line arrives, and 5 - is G held for two beats, exactly one half of the 4/4 measure. Mark every dot above or below (there are none here), every accidental (none), and any 0 rests (none). That three-pass habit — pitch, then rhythm, then decorations — decodes any phrase of this length in under a minute.",
        ],
      },
      {
        heading: "Exercise: read Twinkle Twinkle in full",
        paragraphs: [
          "Here is the opening of Twinkle Twinkle Little Star in C major, 4/4:  1 1 5 5 6 6 5 - | 4 4 3 3 2 2 1 - |",
          "Read it aloud before converting. Bar 1: two quarter notes on C, two on G, two on A, then G held two beats — “twinkle, twinkle, little, star”. Bar 2: F F E E D D, then C held two beats — “how I wonder what you are”. Check yourself: there are no octave dots, no accidentals, no rests, and the only rhythm marks are the dashes that hold the phrase-ending notes. If your spoken rhythm lands on four beats per bar, you read it correctly.",
        ],
      },
      {
        heading: "Common mistakes to avoid",
        paragraphs: [
          "Do not confuse the octave dot written above a digit with the dotted-rhythm dot written after it: 3' is high E, while 3· is a dotted quarter on E. Do not let a dash touch the digit — 5- still works, but spacing 5 - makes the beats countable at a glance. And remember the digits are movable-do: the same line read under 1 = G sounds a whole step higher overall even though every digit stays the same.",
        ],
      },
    ],
    contentZh: [
      {
        heading: "一段话说明什么是简谱",
        paragraphs: [
          "简谱用音级记旋律：数字 1 到 7 代表大调的七个音级，开头的调号（如 1 = C）决定每个数字对应的实际音高。谱面上的其他信息都依附于数字本身：上下的点改变八度，下划线缩短时值，延音线拉长时值，数字后的附点让它变成附点音符，0 是休止，竖线把乐句切成小节。认识这五类记号之后，任何简单的简谱都能读出来。",
        ],
      },
      {
        heading: "读音高：数字 1–7 与高低八度点",
        paragraphs: [
          "先定调。若标 1 = C，则 1 是 C、2 是 D、3 是 E、4 是 F、5 是 G、6 是 A、7 是 B。若标 1 = G，同样的数字代表 G、A、B、C、D、E、F#——音程关系不变，只有起始音改变。",
          "八度点写在数字上方或下方：上方一个点升高一个八度（转换器也接受 1'），下方一个点降低一个八度（也可写作 1,），两个点则是两个八度。在 C 大调中，3 是中音 do 上方的 E，3' 再高一个八度，3, 则落到低八度。",
        ],
      },
      {
        heading: "读节奏：下划线、延音线、附点与小节线",
        paragraphs: [
          "单独的数字是四分音符：5 占一拍。数字下一条下划线减半时值——5_ 是八分音符，5__ 是十六分音符。数字后的延音线拉长时值：5 - 是二分音符，5 - - 占三拍。数字后的附点使时值变为一倍半：5· 是附点四分音符。0 是休止符，规则与音符相同；竖线 | 是小节线，本身不占时值。",
        ],
      },
      {
        heading: "简谱与五线谱对照",
        paragraphs: [
          "简谱的每个记号在五线谱上都有对应：八度点变成音符在线谱上的高低位置，下划线变成符尾与符杠，延音线变成空心符头，0 变成休止符号。完整的逐符号对照表放在专门的符号页，本页不重复抄写——需要查某个记号的五线谱写法时，打开对照页即可。",
        ],
        link: {
          href: "/numbered-notation-symbols",
          label: "Open the numbered notation symbols reference table",
          labelZh: "打开简谱符号对照表",
        },
      },
      {
        heading: "逐符号拆解一段真实乐句",
        paragraphs: [
          "以 C 大调、4/4 的一行为例：5_ 6_ 5_ 3_ | 5 - |",
          "第一遍只读音高（1 = C）：5 是 G，6 是 A，3 是 E。第二遍只读节奏：前四个数字各带一条下划线，都是八分音符——G A G E 占满第一小节前半；小节线之后，5 - 是 G 持续两拍，正好是 4/4 小节的另一半。再检查八度点（本例没有）、变化音（没有）和休止符（没有）。按「音高→节奏→装饰」三遍读，这样的乐句一分钟内就能读完。",
        ],
      },
      {
        heading: "练习：完整读出《小星星》",
        paragraphs: [
          "C 大调、4/4 的《小星星》开头：1 1 5 5 6 6 5 - | 4 4 3 3 2 2 1 - |",
          "先自己读一遍再转换。第一小节：两个四分音符 C、两个 G、两个 A，然后 G 持续两拍——「一闪一闪亮晶晶」。第二小节：F F E E D D，然后 C 持续两拍——「满天都是小星星」。自检：没有八度点、没有变化音、没有休止符，唯一的节奏记号是乐句结尾的延音线。如果你的哼唱每小节正好四拍，就读对了。",
        ],
      },
      {
        heading: "常见错误",
        paragraphs: [
          "不要把数字上方的八度点和数字后的附点混为一谈：3' 是高音 E，而 3· 是 E 上的附点四分音符。延音线与数字之间留空格（5 -），节拍一目了然。另外记住数字是可动 do：同一段谱在 1 = G 下整体听感高一个大二度，而数字完全不变。",
        ],
      },
    ],
    cta: {
      heading: "Got it? Convert it yourself",
      body: "Open the converter, set 1 = C and 4/4, paste the Twinkle Twinkle line from the exercise — 1 1 5 5 6 6 5 - | 4 4 3 3 2 2 1 - | — and watch the same notes appear on the staff. Then export a PNG and compare it with your spoken reading.",
      href: "/convert",
      buttonLabel: "Convert Twinkle Twinkle now",
      headingZh: "学会了吗？到转换器里亲手转一次",
      bodyZh: "打开转换器，设 1 = C 和 4/4，把练习里的《小星星》一行输入进去——1 1 5 5 6 6 5 - | 4 4 3 3 2 2 1 - |——看同样的音符在五线谱上出现，再导出 PNG 与你的哼唱对照。",
      buttonLabelZh: "现在转换《小星星》",
    },
  },
];

export interface LearnPathExample {
  name: string;
  hint: string;
  notation: string;
  href: string;
  ctaLabel: string;
}

export interface LearnPathLevel {
  level: number;
  title: string;
  intro: string;
  lessonSlug?: string;
  examples: LearnPathExample[];
}

// Difficulty-ordered starter path for /learn: each example is copy-ready for /convert.
export const LEARN_PATH: LearnPathLevel[] = [
  {
    level: 1,
    title: "Beginner: quarter notes only, C major",
    intro:
      "Start with the simplest possible material: one digit per beat, no octave dots, no dotted rhythms. Set the converter to 1 = C and 4/4, paste, and compare what you hear with the staff.",
    lessonSlug: "jianpu",
    examples: [
      {
        name: "Ode to Joy — opening phrase",
        hint:
          "Only the digits 1–5, all quarter notes, one held beat at the end. If it parses, you have the fundamentals.",
        notation: "3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2 1 1 -",
        href: "/convert",
        ctaLabel: "Convert this in the converter",
      },
      {
        name: "Twinkle Twinkle Little Star — first verse",
        hint:
          "Still quarter notes and dashes only. The | bar lines split it into 4/4 measures; keep them when you paste.",
        notation: "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -",
        href: "/convert",
        ctaLabel: "Convert this in the converter",
      },
    ],
  },
  {
    level: 2,
    title: "Intermediate: held notes, faster motion and full phrases",
    intro:
      "Same digits, longer phrases and more held beats. Paste with 1 = C and 4/4, then try switching the key to G — the digits never change, only the staff does.",
    lessonSlug: "how-to-read",
    examples: [
      {
        name: "Mary Had a Little Lamb",
        hint:
          "Eight measures with repeated-note hooks. Notice how - holds the last note of each phrase one extra beat.",
        notation: "3 2 1 2 | 3 3 3 - | 2 2 2 - | 3 5 5 - | 3 2 1 2 | 3 3 3 3 | 2 2 3 2 | 1 - - -",
        href: "/convert",
        ctaLabel: "Convert this in the converter",
      },
      {
        name: "Two Tigers",
        hint:
          "Adds eighth notes: 5_ is a half-beat note. Paste, then hover the beamed notes to see underscores become beams on the staff.",
        notation: "1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - | 5_ 6_ 5_ 4_ 3 1 | 5_ 6_ 5_ 4_ 3 1 | 2 5 1 - | 2 5 1 -",
        href: "/convert",
        ctaLabel: "Convert this in the converter",
      },
    ],
  },
  {
    level: 3,
    title: "Advanced: octave dots and beamed sixteenth groups",
    intro:
      "Now the decorations: an apostrophe raises a note one octave (3' = high mi) and a comma lowers it (6, = low la). Paste with 1 = C and 4/4 and watch the staff place notes above and below the home octave.",
    lessonSlug: "reading-jianpu-symbols",
    examples: [
      {
        name: "Up-and-down scale run with octave dots",
        hint:
          "One octave up and back down. Every 1' should land an octave above the opening 1 on the staff.",
        notation: "1 2 3 4 | 5 6 7 1' | 7 6 5 4 | 3 2 1 -",
        href: "/convert",
        ctaLabel: "Convert this in the converter",
      },
      {
        name: "Skipping phrase with low octave",
        hint:
          "Mixes a low 5, with sixteenth notes (5__). If the parser flags a token, check it against the syntax guide in the converter.",
        notation: "1_ 3_ 5_ 3_ | 5, 6, 5, - | 1__ 2__ 3__ 4__ 5 - | 5 3 1 -",
        href: "/convert",
        ctaLabel: "Convert this in the converter",
      },
    ],
  },
];

export function getLessonBySlug(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}

export function getAllLessonSlugs(): string[] {
  return LESSONS.map((l) => l.slug);
}
