/**
 * Browser helper for the site's own event record.
 * Posts events to POST /api/_site/events (no analytics vendor URLs here).
 * Analytics tag ids are read from lib/site-config.json analyticsTags (the site's
 * own settings); the loaders live in app/Analytics.tsx.
 */

import siteConfig from "./site-config.json";

const analyticsTags = (siteConfig.analyticsTags ?? {}) as {
  ga4?: string;
  clarity?: string;
  gtm?: string;
};

function post(name: string, path?: string, props?: Record<string, unknown>): void {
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
    const blob = new Blob([body], { type: "application/json" });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon("/api/_site/events", blob);
    } else if (typeof fetch === "function") {
      fetch("/api/_site/events", {
        method: "POST",
        body,
        keepalive: true,
      }).then((r) => r.body?.cancel()).catch(() => {});
    }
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
