export type FunnelEvent =
  | "tool_start"
  | "result"
  | "paywall_shown"
  | "cta_click"
  | "checkout_start";

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, unknown> }) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  event: FunnelEvent,
  props: Record<string, unknown> = {}
) {
  if (typeof window === "undefined") return;
  try {
    window.plausible?.(event, { props });
    window.gtag?.("event", event, props);
  } catch {
    // never break the tool flow because of analytics
  }
}

export default function Analytics() {
  return (
    <>
      <script
        defer
        data-domain="notabridge.app"
        src="https://plausible.shipsolo.io/js/script.js"
      />
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-BZSDL4T0KB" />
      <script
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-BZSDL4T0KB');
          `,
        }}
      />
    </>
  );
}
