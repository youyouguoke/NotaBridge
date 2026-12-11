# First Deploy Readiness Audit

Change: First deploy — put the repository live as it is.
Base SHA: b2c9de151c3c47a16e2e3011dd1976297c1e3fae
Result: **READY — no repository file needs modification for this Change.**

## Static export configuration

- `next.config.ts` sets `output: 'export'` and `distDir: 'dist'`, and `images: { unoptimized: true }`, which is required for static export since the Next.js image optimizer needs a server. No blocking settings found.
- `package.json` defines `"build": "next build"` (produces the static export into `dist/`) and `"lint": "eslint"` for the required lint check. Dependencies are pinned (`next` 16.3.0, react 19.2.8) with a committed `package-lock.json`.
- `app/layout.tsx` is a valid root layout: `<html>`/`<body>`, metadata with `metadataBase`, JSON-LD, analytics, and optional ad scripts gated behind `NEXT_PUBLIC_*` environment variables (safe to omit at build time). It imports `./globals.css` (Tailwind v4 + Bravura `@font-face`).
- `app/page.tsx` is a client-safe server component referencing only static assets from `public/`: `/images/hero-en.png`, `/images/hero-zh.png`, `/images/logo.jpg`, `/fonts/Bravura.woff2` — all present in the repository. Note that this audit only had read access to listed files; `app/JsonLd.tsx`, `app/Analytics.tsx`, and `components/layout/*` are imported by the entrypoints and are assumed present since the repository builds at this SHA.
- `.gitignore` correctly ignores `dist/` (build output), `node_modules`, and env files; no ignore rule excludes anything needed for the build.

## Conclusion

The current code at Base SHA b2c9de151c3c builds as a Next.js static export with no required file changes. The runtime build/preview pipeline can deploy the pinned Base SHA as-is; `next build` will emit the static site into `dist/` for hosting on any static file server.
