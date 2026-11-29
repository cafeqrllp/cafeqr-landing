declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    __cafeqrAnalyticsInit?: boolean;
  }
}

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const CLARITY_ID_PATTERN = /^[a-z0-9]+$/i;

/**
 * Initializes Google Analytics 4 and Microsoft Clarity once on the client
 * when configured via environment variables (safe no-op during SSR or unconfigured test builds).
 */
export function initAnalytics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__cafeqrAnalyticsInit) return;

  const gaId = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? '').trim();
  const clarityId = (import.meta.env.VITE_CLARITY_PROJECT_ID ?? '').trim();

  if (gaId && GA_ID_PATTERN.test(gaId) && !document.getElementById('cafeqr-ga4-script')) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // GA4 gtag.js expects native Arguments entries inside dataLayer.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId);

    const script = document.createElement('script');
    script.id = 'cafeqr-ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  }

  if (clarityId && CLARITY_ID_PATTERN.test(clarityId) && !document.getElementById('cafeqr-clarity-script')) {
    if (!window.clarity) {
      const q: unknown[] = [];
      window.clarity = Object.assign(
        function clarityStub() {
          // Microsoft Clarity expects native Arguments entries inside queue q.
          // eslint-disable-next-line prefer-rest-params
          q.push(arguments);
        },
        { q }
      );
    }

    const script = document.createElement('script');
    script.id = 'cafeqr-clarity-script';
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
    document.head.appendChild(script);
  }

  window.__cafeqrAnalyticsInit = true;
}

/**
 * Tracks a conversion or funnel interaction event across active analytics providers.
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params ?? {});
    }
    if (typeof window.clarity === 'function') {
      window.clarity('event', eventName);
    }
  } catch {
    // Non-critical telemetry must never interrupt user actions.
  }
}
