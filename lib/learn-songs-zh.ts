import { getSongBySlug } from "@/lib/songs";

export interface LearnSongZh {
  slug: string;
  titleZh: string;
  title: string;
  href: string;
  difficultyLabel: string;
  note: string;
}

// 按难度从易到难排序的练习曲目（数据来自 lib/songs.ts 的谱例库）。
export const LEARN_SONGS_ZH: LearnSongZh[] = [
  {
    slug: "ode-to-joy",
    titleZh: "欢乐颂",
    title: "Ode to Joy",
    href: "/zh/compare/ode-to-joy",
    difficultyLabel: "第 1 级 · 入门",
    note: "只用 1–5，全是四分音符和延音线，没有高低音点，是零基础学简谱的第一首。",
  },
  {
    slug: "twinkle-twinkle-little-star",
    titleZh: "小星星",
    title: "Twinkle Twinkle Little Star",
    href: "/zh/compare/twinkle-twinkle-little-star",
    difficultyLabel: "第 2 级 · 入门",
    note: "加入 6 和句尾延音线，旋律人人会唱，读谱时先哼后读最省力。",
  },
  {
    slug: "mary-had-a-little-lamb",
    titleZh: "玛丽有只小羊羔",
    title: "Mary Had a Little Lamb",
    href: "/zh/compare/mary-had-a-little-lamb",
    difficultyLabel: "第 3 级 · 初级",
    note: "八小节完整乐句，反复出现的同音开头训练稳定的拍子感。",
  },
  {
    slug: "two-tigers",
    titleZh: "两只老虎",
    title: "Two Tigers",
    href: "/zh/compare/two-tigers",
    difficultyLabel: "第 4 级 · 初级",
    note: "第一次出现下划线八分音符（5_ 6_ 5_ 4_），是节奏练习的关键一步。",
  },
  {
    slug: "jasmine-flower",
    titleZh: "茉莉花",
    title: "Jasmine Flower",
    href: "/zh/compare/jasmine-flower",
    difficultyLabel: "第 5 级 · 进阶",
    note: "F 调、带括号连音和高音点 1'，是通往完整歌曲简谱的最后一关。",
  },
].filter((s) => getSongBySlug(s.slug) !== undefined);
