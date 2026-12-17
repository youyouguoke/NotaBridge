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
