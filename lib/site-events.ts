/**
 * Browser helper for the site's own event record.
 * Posts events to POST /api/_site/events (no analytics vendor URLs here).
 * Analytics tag ids are read from lib/site-config.json analyticsTags (the site's
 * own settings); the loaders live in app/Analytics.tsx.
 *
 * The production site is a Next static export (next.config.ts output: 'export'),
 * so this route is not deployed there and internal posts are disabled by default.
 * They can be enabled only for a deployment that explicitly provides the route.
 * Clarity event marks remain active in either mode.
 */

import siteConfig from "./site-config.json";

const analyticsTags = (siteConfig.analyticsTags ?? {}) as {
  ga4?: string;
  clarity?: string;
  gtm?: string;
};

// Static exports have no /api/_site/events route; never probe for it.
const hasSiteEventsEndpoint =
  process.env.NEXT_PUBLIC_SHIPSITE_EVENTS_API === "1";

// Module-level, in-memory only: the first failed send (404 or network failure)
// stops all further sends for this page session.
let disabled = false;

function post(name: string, path?: string, props?: Record<string, unknown>): void {
  if (disabled) return;
  const body = JSON.stringify({
    name,
    path: path ?? (typeof window !== "undefined" ? window.location.pathname : undefined),
    props,
  });
  try {
    // Clarity: mark every recorded event so recordings can be found by what the
    // visitor did (kept literal so it is retrievable in the live scripts).
    if (typeof window !== "undefined" && analyticsTags.clarity) {
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    }
    if (!hasSiteEventsEndpoint || typeof fetch !== "function") return;
    fetch("/api/_site/events", {
      method: "POST",
      body,
      keepalive: true,
    })
      .then((r) => {
        // Any failed response stops sending for good: the production site is a
        // static export with no events route, so every send there 404s.
        if (!r.ok) disabled = true;
        // Drain the (empty) response so the connection is released.
        if (r.body) {
          r.body.cancel().catch(() => {});
        }
      })
      .catch(() => {
        // Fetch rejected (network failure, abort or CORS): stop sending, and
        // never let the rejection surface anywhere.
        disabled = true;
      });
  } catch {
    // never let measurement break the page
  }
}

/** Report one event by name at the moment it happens (never on page load). */
export function trackEvent(
  name: string,
  path?: string,
  props?: Record<string, unknown>
): void {
  post(name, path, props);
}

/** Report a page view. */
export function reportPageView(
  path?: string,
  props?: Record<string, unknown>
): void {
  post("page_view", path, props);
}

/**
 * One helper for the plan's browser events: reports page_view once per page
 * view (with entrance props when this view opens a visit) and export at the
 * moment a download/export is pressed. Nothing is kept in the browser.
 */
export function installSiteEvents(): void {
  if (typeof window === "undefined") return;

  // page_view — entrance when the referrer is empty or another host and the
  // page was not a reload; referrer host and utm_source only when present.
  const path = window.location.pathname;
  const props: Record<string, unknown> = {};
  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  const isReload = nav?.type === "reload";
  let entrance = false;
  try {
    if (document.referrer) {
      const refHost = new URL(document.referrer).hostname;
      if (refHost && refHost !== window.location.hostname) {
        entrance = true;
        props.referrer = refHost;
      }
    } else {
      entrance = true;
    }
  } catch {
    entrance = true;
  }
  if (isReload) entrance = false;
  if (entrance) {
    props.entrance = true;
    const utm = new URLSearchParams(window.location.search).get("utm_source");
    if (utm) props.utm_source = utm;
  }
  reportPageView(path, props);

  // export — one listener reports the plan's export event at the press of a
  // download link or any element marked data-shipsite-export.
  window.addEventListener(
    "click",
    (e) => {
      const target = e.target as HTMLElement | null;
      if (!target || typeof target.closest !== "function") return;
      const hit =
        target.closest("a[download]") ??
        target.closest("[data-shipsite-export]");
      if (hit) post("export", path);
    },
    { passive: true }
  );
}
