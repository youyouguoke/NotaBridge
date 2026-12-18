# /convert 剩余 404 资源排查与修复（任务 task_d7520d6071a544608fef）

## 审计范围

- components/music/StaffRenderer.tsx、components/music/Converter.tsx
- app/convert/page.tsx、app/zh/convert/page.tsx、app/layout.tsx
- next.config.ts、public/_redirects、public/convert-standalone.html

## 已确认并清除的历史 404 源

1. **favicon / icon 图标文件**：layout.tsx 曾引用 `favicon.ico`、`icon-*.png`、`apple-touch-icon.png`，均不在 `public/` 中，在每个页面（含 /convert、/zh/convert）都产生 404。已在先前的修复中改为仅引用实际存在的 `/images/logo.svg` 与 `/images/logo.jpg`（见 layout.tsx 注释）。
2. **Bravura 字体**：StaffRenderer 曾尝试加载 `/fonts/Bravura.woff2`，该文件未发布，产生 403/404。现已在 StaffRenderer 中移除 FontFace 加载——OSMD 内嵌的 VexFlow 自带 Bravura 字形（见 StaffRenderer.tsx 注释）。单文件版 convert-standalone.html 的字体加载仅在 `file://` 本地打开时尝试且静默回退，不会在 /convert 页面产生网络请求。
3. **Adsterra 社会条脚本**（bauval.org）：已在 layout.tsx body 中移除，曾表现为 403/500。

## 本次定位并修复的剩余 404

**根因：浏览器默认的 `/favicon.ico` 探测请求。**

本项目为 `output: 'export'` 静态导出（next.config.ts），`public/` 下没有 `favicon.ico`。虽然 HTML `<head>` 已带 `<link rel="icon">` 指向 SVG/JPEG 图标，浏览器（尤其 Chrome/Safari 的书签与标签页探测）仍会按惯例请求 `/favicon.ico`，静态导出没有任何回退，因此控制台出现一个资源 404。

**修复：** 在 `public/_redirects` 增加一条 200 重写，把 `/favicon.ico` 直接服务为已存在的 `/images/logo.svg`（部署到 `dist/_redirects`，由 Cloudflare Pages 执行），使该探测请求命中真实资源，不再产生 404。

## 验证方式

部署后打开 /convert 与 /zh/convert，确认 DevTools Network/Console 无 404 资源条目；`npm run lint` 与 `npm run build` 通过（静态导出仅复制 `public/_redirects`，不影响页面构建产物）。

# 五线谱宽度换算约定与验证要点（任务 task_44fe7acbe28a4fe0befe，整合 staff-container-fit + musicxml-width-math）

## 宽度契约（容器宽度 → zoom → tenths）

1. **像素层**：`computeScoreLayout(score, width, false, measuresPerRow)`（layout.ts）把 `innerWidth = width - LEFT_MARGIN - RIGHT_MARGIN` 均分为 `measuresPerRow`（默认 4）个等宽小节；简谱与五线谱共用同一份行分配 `computeRowAssignments` 与每小节像素宽度。
2. **tenths 层**：`generateMusicXML`（musicxml.ts）把每小节像素宽度除以 `PX_PER_TENTH = STAFF_PX_PER_TENTH = 10`（layout.ts 常量，对应 OSMD zoom=1 时 1 tenth = 10px 的 SamplingUnit）写入 `<measure width>`。OSMD 逐系统（由 `new-system` 断行保证每系统 4 小节）拉伸填满容器，所以只需比例一致，不需要绝对宽度相等——px/10 保持与 computeScoreLayout 完全相同的比例。
3. **边距层**：OSMD `PageLeftMargin/PageRightMargin` 设为 `LEFT_MARGIN/10`、`RIGHT_MARGIN/10`（EngravingRules 单位 10px），使五线谱系统实际占据的宽度等于简谱 innerWidth。
4. **兜底层（fit-to-width zoom）**：StaffRenderer 在 `osmd.render()` 后量测 SVG 实际宽度，若超出 `container.clientWidth` 则按 `available/rendered` 设 `osmd.Zoom` 重渲，最多迭代两次。这是最终约束：无论 tenths 比例如何被 OSMD 内部缩放， engraving 不会横向溢出，容器无需出现滚动条；导出 PNG 序列化同一 on-screen SVG，与页面一致。
5. **歌词层**：`LyricsHeight = 3`、`BetweenStaffDistance = 3.5`（10px 单位），歌词被压入每小节宽度内、位于谱线下方，不与相邻小节重叠。

## 一致性核查结论

- 三处文件对 `STAFF_PX_PER_TENTH = 10` 的引用一致，无重复定义；旧的 `STAFF_LINE_SPACE/10 ≈ 1.1` 换算已在两改动中被移除，本次仅修正了 StaffRenderer 中残留引用旧换算的注释。
- `StretchLastSystemLine = false` 保证尾行部分行保持比例而非拉伸填满，与简谱尾行布局对应。

## 验证要点

- Compare 视图：无横向滚动条；每系统 4 小节（行首由 new-system 起）；同一小节的小节线与简谱目测垂直对齐。
- 歌词 syllable 不越出所属小节、不与相邻小节歌词重叠。
- 导出 Staff PNG 与页面布局一致（同一 SVG 序列化，2x 缩放）。
- 控制台无新增报错（渲染异常被吞掉，空谱直接清空容器）。
