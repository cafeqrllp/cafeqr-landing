type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    fbq?: FbqFn;
    _fbq?: FbqFn;
    __cafeqrAnalyticsInit?: boolean;
  }
}

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const CLARITY_ID_PATTERN = /^[a-z0-9]+$/i;
const META_PIXEL_ID_PATTERN = /^\d{5,25}$/;

/**
 * Returns true only on the live Production domains so local dev or Staging previews never skew metrics.
 */
export function isProductionAnalyticsHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host === 'www.cafeqr.in' || host === 'cafeqr.in';
}

function isAnalyticsEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return isProductionAnalyticsHost() || (import.meta.env.VITE_ENABLE_ANALYTICS ?? '').trim() === 'true';
}

/**
 * Initializes Google Analytics 4, Microsoft Clarity, and Meta Pixel once on the client
 * when configured via environment variables (safe no-op outside Production cafeqr.in unless enabled).
 */
export function initAnalytics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!isAnalyticsEnabled()) return;
  if (window.__cafeqrAnalyticsInit) return;

  const gaId = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? '').trim();
  const clarityId = (import.meta.env.VITE_CLARITY_PROJECT_ID ?? '').trim();
  const metaPixelId = (import.meta.env.VITE_META_PIXEL_ID ?? '').trim();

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

  if (metaPixelId && META_PIXEL_ID_PATTERN.test(metaPixelId) && !document.getElementById('cafeqr-meta-pixel-script')) {
    if (!window.fbq) {
      const fbqStub: FbqFn = function (...args: unknown[]) {
        if (fbqStub.callMethod) {
          fbqStub.callMethod(...args);
        } else {
          fbqStub.queue!.push(args);
        }
      };
      fbqStub.push = fbqStub;
      fbqStub.loaded = true;
      fbqStub.version = '2.0';
      fbqStub.queue = [];
      window.fbq = fbqStub;
      if (!window._fbq) {
        window._fbq = fbqStub;
      }
    }

    window.fbq('init', metaPixelId);
    window.fbq('track', 'PageView');

    const script = document.createElement('script');
    script.id = 'cafeqr-meta-pixel-script';
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }

  window.__cafeqrAnalyticsInit = true;
}

function dispatchMetaPixelEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window.fbq !== 'function') return;

  const numericPrice = typeof params?.price === 'number' ? params.price : undefined;
  const currency = typeof params?.currency === 'string' && params.currency ? params.currency : 'INR';
  const planId = typeof params?.plan_id === 'string' && params.plan_id ? params.plan_id : 'Cafe QR Plan';
  const orderId = typeof params?.order_id === 'string' && params.order_id ? params.order_id : undefined;

  if (eventName === 'cta_pricing_click') {
    window.fbq('track', 'ViewContent', {
      content_category: 'POS Pricing',
      content_name: String(params?.location ?? 'pricing'),
    });
    return;
  }

  if (eventName === 'pricing_plan_selected' || eventName === 'checkout_start_payment') {
    window.fbq('track', 'InitiateCheckout', {
      content_name: planId,
      content_type: 'product',
      ...(numericPrice !== undefined ? { value: numericPrice, currency } : {}),
    });
    return;
  }

  if (eventName === 'demo_form_submitted') {
    window.fbq('track', 'Lead', {
      content_name: String(params?.business_type ?? 'POS Demo'),
    });
    return;
  }

  if (eventName === 'whatsapp_demo_click') {
    window.fbq('track', 'Contact', {
      content_name: String(params?.location ?? 'whatsapp'),
    });
    return;
  }
  if (eventName === 'checkout_payment_success') {
    const purchasePayload = {
      content_name: planId,
      content_type: 'product',
      value: numericPrice ?? 0,
      currency,
    };
    if (orderId) {
      window.fbq('track', 'Purchase', purchasePayload, { eventID: orderId });
    } else {
      window.fbq('track', 'Purchase', purchasePayload);
    }
  }
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/**
 * Reads Meta browser identifiers (_fbp / _fbc cookies, with fbclid fallback for _fbc)
 * so backend CAPI Purchase events achieve higher Event Match Quality.
 */
export function readMetaBrowserIds(): { fbp?: string; fbc?: string } {
  if (typeof window === 'undefined') return {};
  const fbp = readCookie('_fbp');
  let fbc = readCookie('_fbc');
  if (!fbc) {
    const fbclid = new URLSearchParams(window.location.search).get('fbclid')?.trim();
    if (fbclid) {
      fbc = `fb.1.${Date.now()}.${fbclid}`;
    }
  }
  return {
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
  };
}
/**
 * Tracks a conversion or funnel interaction event across active analytics providers.
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (!isAnalyticsEnabled()) return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params ?? {});
    }
    if (typeof window.clarity === 'function') {
      window.clarity('event', eventName);
    }
    dispatchMetaPixelEvent(eventName, params);
  } catch {
    // Non-critical telemetry must never interrupt user actions.
  }
}
