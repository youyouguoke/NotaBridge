"use client";

import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";
import { installSiteEvents } from "../lib/site-events";

export { trackEvent } from "../lib/site-events";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

const tags = (siteConfig.analyticsTags ?? {}) as AnalyticsTags;
const isProduction = process.env.NEXT_PUBLIC_BUILD_ENV === "production";

function appendScript(src: string, attrs?: Record<string, string>): HTMLScriptElement {
  const s = document.createElement("script");
  s.src = src;
  s.async = true;
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  }
  document.head.appendChild(s);
  return s;
}

/**
 * Key-action reporting: call trackEvent(name, props) from lib/site-events.ts at the
 * moment each key action happens (e.g. export/download of the result, tool start,
 * paywall shown). Never report on page load.
 */
export default function Analytics() {
  // Load the owner's analytics tags (production build only, never on preview).
  useEffect(() => {
    if (!isProduction) return;

    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      const dataLayer: unknown[] = window.dataLayer;
      window.gtag = (...args: unknown[]) => {
        dataLayer.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript("https://www.googletagmanager.com/gtag/js?id=" + tags.ga4);
    }

    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        function (...args: unknown[]) {
          (window.clarity!.q = window.clarity!.q || []).push(args);
        } as Window["clarity"];
      appendScript("https://www.clarity.ms/tag/" + tags.clarity);
    }

    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript("https://www.googletagmanager.com/gtm.js?id=" + tags.gtm);
    }

    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    if (tags.plausible?.src) {
      appendScript(tags.plausible.src, {
        "data-domain": tags.plausible.domain ?? "",
      });
    }
  }, []);

  // Report page_view and the plan's browser events through the site's own
  // event record (production only, one helper in lib/site-events.ts).
  useEffect(() => {
    if (!isProduction) return;
    installSiteEvents();
  }, []);

  return null;
}
