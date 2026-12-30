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
  // Optional SEO-only overrides: when set, they replace the default
  // `${title} | NotaBridge Learn` title and description in the page
  // metadata without changing the on-page headings or body copy.
  metaTitle?: string;
  metaDescription?: string;
  content: LessonSection[];
  contentZh: LessonSection[];
  cta?: { heading: string; body: string; href: string; buttonLabel: string; headingZh?: string; bodyZh?: string; buttonLabelZh?: string };
}

export const LESSONS: Lesson[] = [
  {
    slug: "jianpu",
    title: "What is Numbered Notation?",
    titleZh: "什么是简谱",
    metaTitle: "What Is Numbered Notation? Jianpu (简谱) Numbers 1–7 Explained",
    metaDescription:
      "Jianpu (简谱) writes melodies as digits 1–7: 1 is the tonic, dots move octave. See the number-to-note map, then paste real jianpu into the converter.",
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
    descriptionZh: "简谱怎么读？从调号拍号、数字音高、下划线节奏到八度点休止符，一篇简谱入门带你完整读出《两只老虎》，并到转换器里转五线谱逐音核对、导出对照。",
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
        heading: "简谱怎么读：先给一段话答案",
        paragraphs: [
          "简谱怎么读？一句话：先看谱子开头的调号和拍号，再把每个数字按调号读成唱名，用下划线和延音线数拍子，用高低音点定位八度，0 是休止，| 是小节线。认识这几十个符号就能看懂简谱里的绝大多数旋律。",
          "不用等读完这篇再动手：下面的每一段谱例都可以直接粘进转换器，边读边看五线谱生成，读错了马上能发现。",
        ],
        link: {
          href: "/zh/convert",
          label: "Open the numbered-to-staff converter",
          labelZh: "打开简谱转五线谱转换器",
        },
      },
      {
        heading: "先看两行：调号与拍号",
        paragraphs: [
          "拿到任何一段简谱，先看最上面的两行信息。第一行是调号，写成「1 = C」「1 = G」这样的等式，它回答「数字 1 落在哪个实际音高」；第二行是拍号，写成 4/4、3/4 这样上下两个数字，它回答「每小节有几拍、以什么音符为一拍」。4/4 就是每小节四拍、四分音符为一拍。",
          "这两行决定了后面所有数字和节奏记号的含义，所以简谱入门的第一步永远是先读它们，再读音符。如果只看数字不看调号，同一份谱在不同调里读出来的音高会整体不一样。",
        ],
      },
      {
        heading: "第一步 读音高：数字与调号",
        paragraphs: [
          "数字 1 到 7 分别是唱名 do、re、mi、fa、sol、la、si。调号决定 1 是哪个音：1 = C 时，1、2、3、4、5、6、7 就是 C、D、E、F、G、A、B；换成 1 = G，同样的数字变成 G、A、B、C、D、E、F#。数字之间的音程关系永远不变，变的只是起始音——这就是「可动 do」。",
          "遇到 # 或 b 写在数字前（如 #4），表示把这一级音临时升、降半音。读音高的正确顺序是：先确认调号，再从左到右把每个数字念成唱名，念不出来的地方通常意味着漏看了调号或变化音记号。",
        ],
      },
      {
        heading: "第二步 读节奏：下划线与拍数",
        paragraphs: [
          "音高读对了还要知道每个音唱多长。单独的数字是一拍（四分音符）；数字后的下划线把时值减半，1_ 是半拍的八分音符，1__ 是四分之一拍的十六分音符；数字后的延音线 - 每条延长一拍，1 - 是两拍，1 - - 是三拍。",
          "数节奏的小窍门是按小节核算：4/4 的每小节拍数加起来必须正好是四拍。比如 5_ 6_ 5_ 4_ 是四个半拍共两拍，再接两个一拍的音就凑满一小节。怎么数都凑不齐时，多半是漏抄了一条下划线或一条延音线。",
        ],
      },
      {
        heading: "第三步 八度点、休止与小节线",
        paragraphs: [
          "八度点解决「唱哪个八度」：纸面简谱在数字上方加点表示高一个八度、下方加点表示低一个八度，可以叠两个点；打字输入时写成 1' 和 1,。在 1 = C 里，3 是中音区的 mi，3' 高一个八度，3, 低一个八度。",
          "0 是休止符，规则与音符完全相同：0_ 是半拍休止，0 - 是两拍休止。竖线 | 是小节线，本身不占时值，只把乐句切成小节，方便你按小节核对拍数。到此为止，怎么看简谱的三类信息——音高、节奏、八度——就都齐了。",
        ],
      },
      {
        heading: "完整带读：《两只老虎》第一句",
        paragraphs: [
          "用 1 = C、4/4 里的《两只老虎》第一句做完整示范，输入谱是：1 2 3 1 | 1 2 3 1 | 3 4 5 - |",
          "第一遍只读音高：1 2 3 1 是 do re mi do，重复一次，然后 3 4 5 是 mi fa sol。第二遍只读节奏：前两小节每小节四个一拍的音正好四拍；第三小节 3、4 各一拍，5 - 持续两拍，也正好四拍。第三遍查装饰：全句没有八度点、没有变化音、没有休止符，唯一的节奏记号是句尾的延音线。",
          "把它粘进转换器，五线谱上会出现完全对应的音符：C D E C 各占一拍落在中音区，句尾的 G 是二分音符（空心符头）。逐音核对两边一致，说明这半句你看懂简谱了；再哼一遍，音高和节奏都对得上，就是真的会读了。",
        ],
      },
      {
        heading: "三遍自检：音高、节奏、八度",
        paragraphs: [
          "读任何一句简谱都可以固定用三遍法自检。第一遍只问音高：调号是什么，每个数字念成什么唱名，有没有 # 或 b？第二遍只问节奏：每小节拍数凑齐了吗，下划线和延音线各占几拍？第三遍只问八度和休止：有没有高低音点，0 出现在哪里，小节线把乐句分成了几小节？",
          "三遍各自独立，比一遍混着读快得多，也不容易漏记号。三遍都过了再开口唱或粘贴转换，基本不会再返工。",
        ],
      },
      {
        heading: "常见坑：可动 do 与附点混淆",
        paragraphs: [
          "坑一：以为 1 永远是 C。数字是可动 do，1 只是主音的唱名；在 1 = G 里整句听感比 1 = C 高一个大二度，而谱面数字完全不变。判断实际音高永远先看调号那一行。",
          "坑二：把八度点和附点混为一谈。八度点标在数字上方（打字写作 1'），改变音的八度；附点写在数字后（写作 1.），把时值延长一半。3' 是高音 mi，3. 是一拍半的附点四分音符，两者互不相干。",
          "坑三：下划线没贴着数字。本站转换器按已验证的语法解析：1_ 必须把下划线直接跟在数字后面才是八分音符，延音线则建议写成 5 - 带空格，方便按拍阅读；输入里的换行会被当作小节分隔处理，所以粘贴时保留原有的 | 小节线最稳妥。",
        ],
      },
      {
        heading: "到转换器验证并导出",
        paragraphs: [
          "最后一步把阅读变成验证。打开 /zh/convert，调号选 C、拍号选 4/4，把练习谱粘进输入框——例如《两只老虎》的 1 2 3 1 | 1 2 3 1 | 3 4 5 - |——右侧即时生成五线谱。切到「对照」标签逐音符比对：每个数字对应哪个符头、下划线变成了哪条符杠、延音线对应哪个空心符头，看懂简谱与五线谱的对应关系只需这一屏。",
          "发现对不上的音符，回到三遍法找出错的那一遍改掉再转。核对无误后，用导出按钮把简谱或五线谱保存成 PNG，作为你的第一份亲手读出来的乐谱。换一首曲子重复这套流程，简谱怎么读这件事就真正变成了肌肉记忆。",
        ],
        link: {
          href: "/zh/convert",
          label: "Open the numbered-to-staff converter",
          labelZh: "打开简谱转五线谱转换器，粘贴练习谱",
        },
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
          "Rhythm in numbered notation is written with just three kinds of marks attached to the digits 1–7: underlines that shorten a note, dashes that lengthen it, and a dot that stretches it by half again. A plain number like 1 is a quarter note by default and lasts one beat. Add _ underneath to make it an eighth note (1_) or __ for a sixteenth note (1__). Every underline halves the value again, so two sixteenth notes fit into the same time as one quarter note.",
          "Add - after a number to extend its duration: 1 - is a half note (two beats) and 1 - - - is a whole note (four beats in 4/4). A dot after the number (1.) makes it a dotted note, adding half of the original value — a dotted quarter 1. lasts one and a half beats. Rests and octave dots use the same grammar, so once these three marks are familiar you can read almost any rhythmic line in jianpu.",
        ],
      },
      {
        heading: "Duration symbols at a glance",
        paragraphs: [
          "Keep this reference handy; it is the complete rhythm vocabulary you need for simple songs:",
          "1 — quarter note: one beat, the default when a digit carries no mark.",
          "1_ — eighth note: half a beat; two of them fill one beat.",
          "1__ — sixteenth note: a quarter of a beat; four of them fill one beat.",
          "1 - — half note: two beats, written with one dash after the digit.",
          "1 - - - — whole note: four beats, filling an entire 4/4 measure.",
          "1. — dotted note: one and a half times the base value (a dotted quarter is 1.5 beats).",
          "0 — quarter rest: one beat of silence, following the same rules as notes.",
          "| — bar line: divides the line into measures and takes no time itself.",
        ],
      },
      {
        heading: "Rests and Barlines",
        paragraphs: [
          "The number 0 represents a rest. It follows the same duration rules as notes: 0_ is a half-beat (eighth) rest, 0__ a sixteenth rest, 0 - a two-beat rest, and 0. a dotted one-and-a-half-beat rest. Rests never carry octave dots or accidentals, and they count toward the beat total of their measure exactly like sounding notes do.",
          "Use the vertical bar | to separate measures. A bar line itself takes no time — it is a boundary, not a note — but it is your best proofreading tool: in 4/4, the durations inside every pair of bar lines must add up to exactly four beats. Count each measure as you write it and mistakes surface immediately instead of after conversion.",
        ],
      },
      {
        heading: "Paste-ready rhythm examples",
        paragraphs: [
          "Every example below parses cleanly in 4/4 — each measure sums to exactly four beats — so you can copy any line straight into the converter and watch the staff render without errors.",
          "Quarter notes and dashes only:  1 2 3 4 | 3 4 5 - |  First bar: four one-beat notes. Second bar: 3, 4 on beats one and two, then 5 held through beats three and four as a half note.",
          "Eighth and sixteenth notes:  5_ 6_ 5_ 3_ 1 2 | 5__ 6__ 5_ 3_ 1 - |  First bar: four eighth notes (two beats) plus two quarter notes (two beats). Second bar: two sixteenths plus two eighths (one and a half beats) and 1 - landing on the last two and a half... in fact 1 - here is the two-beat half note that closes the bar at exactly four.",
          "Rests and dotted rhythm:  1. 2_ 3_ 4 | 0 2 3 4 | 0 - 5 6 |  Bar one: a dotted quarter (1.5 beats), two eighths (one beat) and a quarter. Bar two opens with a one-beat rest. Bar three opens with a two-beat rest — the same silence, twice as long.",
          "A whole phrase:  1 1 5 5 | 6 6 5 - | 4_ 3_ 4_ 3_ 2 2 | 1 - - - |  The last bar is a single whole note: 1 - - - fills all four beats with one held sound.",
        ],
      },
      {
        heading: "Common mistakes with - (extension dashes)",
        paragraphs: [
          "The most frequent dash error is miscounting how many dashes a duration needs. One dash means two beats (half note); three dashes mean four beats (whole note). Writers often add a dash per beat after the first, so 1 - - looks like three beats — but the converter treats any run of two or more dashes as a whole note. If you need three beats in 4/4, write a dotted half (2 - . or use a dotted note instead) or split the value across notes rather than stacking two dashes.",
          "A second mistake is letting a dash attach to the wrong note across a bar line. Always keep dashes on the same line as the note they extend and put a space before each |. Writing 5 -|1 2 3 1 still parses, but spacing it as 5 - | 1 2 3 1 makes the beat count readable at a glance and prevents the bar line from being swallowed into the duration.",
          "Finally, do not confuse the extension dash with the dotted dot. 5 - holds G for two beats; 5. holds G for one and a half. They look similar in small fonts, but one is written with a dash after a space and the other with a dot immediately after the digit.",
        ],
      },
      {
        heading: "Common mistakes with _ (underbars)",
        paragraphs: [
          "Underbars must sit immediately after the digit: 1_ is an eighth note, but 1 _ with a space is read as two separate tokens and can fail or change meaning. When typing quickly it is easy to drop an underline entirely — then 5_ 6_ 5_ 3_ becomes four quarter notes and your measure suddenly overflows to six beats. If the converter reports a duration error in one measure, recount the underlines first; a missing one is almost always the cause.",
          "The opposite error is doubling an underline by accident. 1__ is a sixteenth note (a quarter of a beat), so a line written as 1__ 2__ 3__ 4__ holds only one beat of music — two beats short of a 4/4 bar. Sixteenths are worth adding only in pairs or groups of four, so their fractions land cleanly on the beat.",
          "Also remember that an underline halves the note it is attached to, not the whole group. In 3_5_ both digits are eighth notes — the converter expands the compact pair into two beamed eighths — whereas 3 5_ is a quarter followed by an eighth, a very different rhythm even though the digits look similar.",
        ],
      },
      {
        heading: "Paste these into the converter",
        paragraphs: [
          "Reading about rhythm only becomes knowing it when you hear it. Open the converter, leave the key at 1 = C and the meter at 4/4, and paste any example string from the section above — including its bar lines. The staff renders instantly: underlines appear as beams linking note stems, dashes appear as hollow noteheads, rests appear as rest signs, and every measure lines up four beats per bar.",
          "If the converter reports a duration error, the message names the measure number and how many beats it is short or over — use that to find the underline or dash you miscounted, fix it, and re-paste. This two-minute feedback loop is the fastest way to internalize how each symbol changes the beat.",
        ],
        link: {
          href: "/convert",
          label: "Open the numbered-to-staff converter",
          labelZh: "打开简谱转五线谱转换器",
        },
      },
      {
        heading: "FAQ: rests and bar lines",
        paragraphs: [
          "How do I write a rest that lasts two beats? Write 0 - — the digit 0 followed by one dash, exactly like a half note. For a one-beat rest use plain 0; for a half-beat rest use 0_; for a full-measure rest in 4/4 use 0 - - -.",
          "Can a measure start or end with a rest? Yes. Rests obey the same duration rules as notes and simply occupy beats, so 0 2 3 4 and 1 2 3 0 are both well-formed 4/4 measures that sum to four beats.",
          "Do I have to type the bar lines? No — the parser can infer measures, but you should keep them. Bar lines let both you and the converter verify that each measure totals exactly four beats, and they preserve your intended phrasing when the line is long.",
          "Does a bar line add any duration? Never. | is purely a boundary marker; it contributes zero beats. Doubling it as || marks a final or section-ending double bar.",
          "What happens if my beats do not add up? The converter still renders the notes but flags the measure by number, showing the current and required beat counts. Fix the flagged measure — usually a missing underline or dash — and the error disappears.",
        ],
      },
    ],
    contentZh: [
      {
        heading: "简谱中的节奏",
        paragraphs: [
          "简谱的节奏只用三种记号写在数字 1–7 上：缩短时值的下划线、延长时值的延音线，以及增加一半时值的附点。单独的数字如 1 默认是四分音符，占一拍。加 _ 变成八分音符（1_），加 __ 变成十六分音符（1__）；每条下划线把时值再减半，所以两个十六分音符正好等于一个四分音符的长度。",
          "在数字后加 - 可延长时值：1 - 是二分音符（两拍），1 - - - 是全音符（4/4 中的四拍）。数字后加 .（附点）表示增加原时值的一半——附点四分音符 1. 占一拍半。休止符与高低音点沿用同一套语法，认识这三种记号后，简谱里几乎所有的节奏行都能读出来。",
        ],
      },
      {
        heading: "时值符号一览",
        paragraphs: [
          "把这张速查表放在手边，它就是简单歌曲所需的全部节奏词汇：",
          "1 — 四分音符：一拍，数字不带任何记号时的默认时值。",
          "1_ — 八分音符：半拍，两个正好凑一拍。",
          "1__ — 十六分音符：四分之一拍，四个凑一拍。",
          "1 - — 二分音符：两拍，数字后一条延音线。",
          "1 - - - — 全音符：四拍，占满整个 4/4 小节。",
          "1. — 附点音符：原时值的一倍半（附点四分音符是 1.5 拍）。",
          "0 — 四分休止符：一拍休止，规则与音符相同。",
          "| — 小节线：把乐句切成小节，本身不占时值。",
        ],
      },
      {
        heading: "休止符与小节线",
        paragraphs: [
          "数字 0 表示休止符，时值规则与音符完全相同：0_ 是半拍（八分）休止，0__ 是十六分休止，0 - 是两拍休止，0. 是一拍半的附点休止。休止符不带高低音点和变化音，并和小节里的音符一样计入拍数。",
          "用竖线 | 分隔小节。小节线本身不占时值——它是边界，不是音符——但它是最有用的校对工具：4/4 里每对小节线之间的时值必须正好四拍。写谱时逐小节数拍，错误立刻暴露，而不是等转换之后才发现。",
        ],
      },
      {
        heading: "可直接粘贴的节奏实例",
        paragraphs: [
          "下面每个例子都在 4/4 下可正常解析——每小节拍数正好四拍——整行复制进转换器即可渲染，不会报错。",
          "只用四分音符和延音线：1 2 3 4 | 3 4 5 - | 第一小节四个一拍的音；第二小节 3、4 各占一拍，5 - 持续第三、四拍成二分音符。",
          "八分与十六分音符：5_ 6_ 5_ 3_ 1 2 | 5__ 6__ 5_ 3_ 1 - | 第一小节四个八分音符（两拍）加两个四分音符（两拍）；第二小节两个十六分加两个八分（一拍半），结尾的 1 - 是两拍二分音符，正好凑满四拍。",
          "休止与附点节奏：1. 2_ 3_ 4 | 0 2 3 4 | 0 - 5 6 | 第一小节是附点四分（1.5 拍）、两个八分（一拍）和一个四分；第二小节以一拍休止开头；第三小节以两拍休止开头——同样的静默，长度加倍。",
          "完整乐句：1 1 5 5 | 6 6 5 - | 4_ 3_ 4_ 3_ 2 2 | 1 - - - | 最后一小节是单个全音符：1 - - - 用一个持续音占满四拍。",
        ],
      },
      {
        heading: "延音线 - 的常见错误",
        paragraphs: [
          "最常见的延音线错误是数错条数。一条线是两拍（二分音符），三条线是四拍（全音符）。有人按「第一条之后每拍补一条」写成 1 - - 以为占三拍——但转换器把两连或以上的延音线一律当作全音符。4/4 里如果需要三拍，请写成附点二分（2 - . 或用附点记号），或把时值拆到多个音符上，而不是叠两条线。",
          "第二个错误是延音线跨过小节线粘到别的音上。延音线要和被延长的音写在同一行、每个 | 前留空格。5 -|1 2 3 1 也能解析，但写成 5 - | 1 2 3 1 让每小节拍数一目了然，也避免小节线被吞进时值里。",
          "最后，别把延音线和附点弄混：5 - 是 G 持续两拍，5. 是 G 持续一拍半。小字号下两者容易看混，但一个写在空格后的横线，一个紧跟在数字后的点。",
        ],
      },
      {
        heading: "下划线 _ 的常见错误",
        paragraphs: [
          "下划线必须紧跟数字：1_ 是八分音符，而 1 _ 中间有空格会被当成两个独立记号，可能解析失败或改变含义。快速输入时还容易漏掉一条下划线——5_ 6_ 5_ 3_ 少写一条就变成四个四分音符，小节瞬间超拍到六拍。转换器报某小节时值错误时，先重数下划线，漏一条几乎总是原因。",
          "相反的错误是误写成双下划线。1__ 是十六分音符（四分之一拍），一行 1__ 2__ 3__ 4__ 只有一拍的音乐——比 4/4 小节少两拍。十六分音符最好成对或四个一组出现，分数才干净地落在拍点上。",
          "还要记住：下划线只缩短它紧贴的那个音，不是整组。3_5_ 里两个数字都是八分音符——转换器把紧凑的一对展开成两个符杠相连的八分音符；而 3 5_ 是一个四分加一个八分，即使数字看起来相近，节奏完全不同。",
        ],
      },
      {
        heading: "把例子贴进转换器",
        paragraphs: [
          "读到节奏不等于掌握节奏，听到才算数。打开转换器，保持 1 = C 和 4/4，把上一节的任意一行例子——连同小节线——整行粘进输入框。五线谱即时渲染：下划线变成连接符尾的符杠，延音线变成空心符头，休止变成休止符号，每小节四拍整齐对齐。",
          "如果转换器报时值错误，提示会写明小节号和差了多少拍——据此找出数错的下划线或延音线，改完再粘。这个两分钟的反馈循环，是内化每个记号如何改变拍数的最快方式。",
        ],
        link: {
          href: "/zh/convert",
          label: "Open the numbered-to-staff converter",
          labelZh: "打开简谱转五线谱转换器",
        },
      },
      {
        heading: "FAQ：休止符与小节线",
        paragraphs: [
          "两拍的休止怎么写？写 0 -——数字 0 后加一条延音线，和二分音符完全一样。一拍休止用 0，半拍休止用 0_，4/4 的整小节休止用 0 - - -。",
          "小节能以休止开头或结尾吗？可以。休止符与音符规则相同、只占拍数，所以 0 2 3 4 和 1 2 3 0 都是每小节正好四拍的合法 4/4 小节。",
          "小节线必须输入吗？不必——解析器可以推断小节，但建议保留。小节线让你和转换器都能核对每小节是否正好四拍，长乐句里也能保留你想要的分句。",
          "小节线占时值吗？从不。| 只是边界记号，占零拍；写成 || 表示终止或段落结束的双小节线。",
          "拍数不齐会怎样？转换器仍会渲染音符，但会按小节号标出问题，显示当前与应有的拍数。改正被标出的那一小节——通常是一条漏掉的下划线或延音线——错误即消失。",
        ],
      },
    ],
    cta: {
      heading: "Got it? Convert it yourself",
      body: "Open the converter, set 1 = C and 4/4, and paste one of the rhythm examples above — for instance 1. 2_ 3_ 4 | 0 2 3 4 | 0 - 5 6 | — and watch the dotted note, the beamed eighths and the rests appear on the staff, measure by measure.",
      href: "/convert",
      buttonLabel: "Convert a rhythm example now",
      headingZh: "学会了吗？到转换器里亲手转一次",
      bodyZh: "打开转换器，设 1 = C 和 4/4，把上面的任意一行节奏例子粘进去——例如 1. 2_ 3_ 4 | 0 2 3 4 | 0 - 5 6 |——逐小节看附点音符、符杠相连的八分音符和休止符在五线谱上出现。",
      buttonLabelZh: "现在转换节奏实例",
    },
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
