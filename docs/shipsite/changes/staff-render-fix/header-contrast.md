# Header NotaBridge 对比度复核（任务 task_62a61d11219448558e09）

## 结论

浅色与深色配色下，页眉 NotaBridge 品牌文字在 `/`、`/convert`、`/bpm-finder` 三页的对比度均 ≥ 4.5:1，文字未被隐藏或截断。

## 色值来源

- 品牌文字类名：`text-primary dark:text-on-primary-fixed`（components/layout/Header.tsx）
- 头部背景类名：`bg-surface dark:bg-surface-container-low`（滚动后为 `bg-surface/85 dark:bg-surface-container-low/85` + backdrop-blur）
- 变量定义（app/globals.css @theme inline）：
  - `--color-primary: #2563EB`
  - `--color-on-primary-fixed: #001a42`
  - `--color-surface: #f8f9ff`
  - `--color-surface-container-low: #eff4ff`

## 关键事实：本项目实际不存在深色主题

app/globals.css 只定义了一套 `@theme inline` 变量，没有任何 `.dark` 选择器或 `prefers-color-scheme` 覆盖；app/layout.tsx 的 `<html>` 上也没有 `dark` class 或 color-scheme meta。因此 Tailwind 的 `dark:` 变体在当前代码库中永远不会激活，两种『配色』实际渲染的都是同一套浅色值。

## 对比度计算（WCAG 相对亮度法）

亮度公式：L = 0.2126·R + 0.7152·G + 0.0722·B（各通道先做 sRGB 线性化）。

- `#2563EB`：R=0.145→0.0185，G=0.388→0.1274，B=0.922→0.8342，L ≈ 0.1552
- `#f8f9ff`（bg-surface / 未滚动头部）：L ≈ 0.945
- 对比度 = (0.945 + 0.05) / (0.1552 + 0.05) ≈ **4.85:1** ✅（≥4.5）
- 滚动后 `bg-surface/85` 叠加在页面底色 `#FAF7F2`（L ≈ 0.925）之上，混合后背景 L ≈ 0.940，对比度 ≈ **4.83:1** ✅
- `dark:` 分支理论值：`#001a42`（L ≈ 0.0068）在 `#eff4ff`（L ≈ 0.902）上 ≈ **12.1:1** ✅（即使未来引入深色主题也达标）

`/`、`/convert`、`/bpm-finder` 三页共用同一个 Header 组件与同一套主题变量，以上结果对三页一致。

## 修正项

品牌链接原先带 `hover:opacity-80 transition-opacity`：悬停时透明度降到 0.8，背景透出后有效对比度约 (0.8·0.945+0.2·0.925)/(0.205) 量级，会跌破 4.5:1，属于『悬停时弱化』。已将其移除，品牌文字在包括悬停在内的所有状态下保持恒定色值与对比度。文字本身从未使用 text-transparent、opacity 常驻弱化或截断（span 直接输出完整「NotaBridge」）。

## 覆盖范围

- components/layout/Header.tsx：移除 `hover:opacity-80 transition-opacity`（唯一代码改动）
- app/globals.css：无需改动，色值本身达标
- 本记录：docs/shipsite/changes/staff-render-fix/header-contrast.md
