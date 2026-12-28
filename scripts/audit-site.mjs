import crypto from 'node:crypto';
import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const PROD_ORIGIN = 'https://www.cafeqr.in';
const SITEMAP_URL = `${PROD_ORIGIN}/sitemap.xml`;
const APP_ORIGIN = 'https://app.cafeqr.in';

const args = new Set(process.argv.slice(2));
const SKIP_PSI = args.has('--skip-psi');
const STRICT = args.has('--strict');
const SAVE_REPORT = args.has('--save');
const GSC_TOKEN = args.has('--gsc-token');
const GSC_VERIFY = args.has('--gsc-verify');

/**
 * Loads optional local environment files (.env.local, .env) without extra dependencies.
 */
function loadLocalEnv() {
  for (const filename of ['.env.local', '.env']) {
    const fullPath = path.join(PROJECT_ROOT, filename);
    if (!fs.existsSync(fullPath)) continue;
    const raw = fs.readFileSync(fullPath, 'utf-8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val.replace(/\\n/g, '\n');
      }
    }
  }
}

async function safeFetch(url, options = {}, timeoutMs = 15000) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'User-Agent': 'CafeQR-HealthMonitor/1.0 (+https://www.cafeqr.in)',
      ...(options.headers || {}),
    },
  });
}

function addFinding(findings, severity, category, message) {
  findings.push({ severity, category, message });
}

function inspectHtmlPage(url, html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i)
    || html.match(/<meta\s+content=["']([\s\S]*?)["']\s+name=["']description["']\s*\/?>/i);
  const description = descMatch ? descMatch[1].trim() : '';
  const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']\s*\/?>/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : '';

  const hasH1 = /<h1[\s>]/i.test(html);
  const hasRocketLoader = /cloudflare-static\/rocket-loader\.min\.js/i.test(html);
  const hasEmailObfuscation = /cloudflare-static\/email-decode\.min\.js|\/cdn-cgi\/l\/email-protection/i.test(html);

  let jsonLdValid = true;
  let productSchemaCount = 0;
  let productOfferWarnings = 0;
  const ldMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      const items = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
      for (const item of items) {
        if (item?.['@type'] === 'Product') {
          productSchemaCount += 1;
          const offers = item.offers || {};
          const ship = offers.shippingDetails || {};
          if (!offers.validFrom || !offers.hasMerchantReturnPolicy || !ship.deliveryTime) {
            productOfferWarnings += 1;
          }
        }
      }
    } catch {
      jsonLdValid = false;
    }
  }

  return {
    url,
    titleLen: title.length,
    descLen: description.length,
    canonicalMatches: canonical === url || canonical === url.replace(/\/$/, ''),
    canonical,
    hasH1,
    hasRocketLoader,
    hasEmailObfuscation,
    jsonLdValid,
    productSchemaCount,
    productOfferWarnings,
  };
}

/**
 * Crawls every URL in live Production sitemap.xml in bounded batches and validates SEO/Schema integrity.
 */
async function auditSitemapRoutes(findings) {
  let res;
  try {
    res = await safeFetch(SITEMAP_URL);
  } catch (err) {
    addFinding(findings, 'P0', 'Sitemap', `${SITEMAP_URL} unreachable (${err instanceof Error ? err.message : 'fetch error'})`);
    return { totalUrls: 0, healthy200: 0, pages: [] };
  }
  if (!res.ok) {
    addFinding(findings, 'P0', 'Sitemap', `GET ${SITEMAP_URL} returned HTTP ${res.status}`);
    return { totalUrls: 0, healthy200: 0, pages: [] };
  }

  const xml = await res.text();
  const urls = Array.from(new Set([...xml.matchAll(/<loc>\s*(https?:\/\/[^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].trim())));
  if (urls.length === 0) {
    addFinding(findings, 'P0', 'Sitemap', 'Live sitemap.xml contains 0 <loc> entries');
    return { totalUrls: 0, healthy200: 0, pages: [] };
  }

  const pages = [];
  const batchSize = 6;
  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (url) => {
        try {
          const r = await safeFetch(url);
          if (!r.ok) {
            return { url, status: r.status, error: `HTTP ${r.status}` };
          }
          const html = await r.text();
          return { url, status: r.status, ...inspectHtmlPage(url, html) };
        } catch (err) {
          return { url, status: 0, error: err instanceof Error ? err.message : 'Fetch error' };
        }
      })
    );
    pages.push(...results);
  }

  let healthy200 = 0;
  let rocketLoaderPages = 0;
  let emailDecodePages = 0;
  let offerWarnPages = 0;

  for (const p of pages) {
    if (p.status !== 200) {
      addFinding(findings, 'P0', 'Route', `${p.url} failed (${p.error || p.status})`);
      continue;
    }
    healthy200 += 1;
    if (!p.titleLen || p.titleLen > 65) {
      addFinding(findings, 'P1', 'Meta Title', `${p.url} title length is ${p.titleLen} chars (target <= 65)`);
    }
    if (!p.descLen) {
      addFinding(findings, 'P1', 'Meta Desc', `${p.url} missing meta description`);
    }
    if (!p.hasH1) {
      addFinding(findings, 'P1', 'SSR/HTML', `${p.url} missing <h1> in initial HTML (client-rendered fallback?)`);
    }
    if (!p.canonicalMatches) {
      addFinding(findings, 'P1', 'Canonical', `${p.url} canonical mismatch (${p.canonical || 'none'})`);
    }
    if (!p.jsonLdValid) {
      addFinding(findings, 'P0', 'Schema', `${p.url} has invalid JSON-LD`);
    }
    if (p.hasRocketLoader) rocketLoaderPages += 1;
    if (p.hasEmailObfuscation) emailDecodePages += 1;
    if (p.productOfferWarnings > 0) offerWarnPages += 1;
  }

  if (rocketLoaderPages > 0) {
    addFinding(findings, 'P1', 'Cloudflare', `Rocket Loader detected on ${rocketLoaderPages}/${pages.length} live pages (turn OFF in Speed -> Settings)`);
  }
  if (emailDecodePages > 0) {
    addFinding(findings, 'P1', 'Cloudflare', `Email Address Obfuscation detected on ${emailDecodePages}/${pages.length} live pages (can cause /cdn-cgi/l/email-protection 404s)`);
  }
  if (offerWarnPages > 0) {
    addFinding(findings, 'P1', 'Merchant Schema', `${offerWarnPages} Product schema page(s) lack validFrom / shippingDetails.deliveryTime / hasMerchantReturnPolicy`);
  }

  return { totalUrls: urls.length, healthy200, pages };
}

/**
 * Checks Production homepage headers, edge caching, WebP markup, and lazy Razorpay compliance.
 */
async function auditHomepageEdgeAndDom(findings) {
  let res;
  try {
    res = await safeFetch(`${PROD_ORIGIN}/`);
  } catch (err) {
    addFinding(findings, 'P0', 'Homepage', `${PROD_ORIGIN}/ unreachable (${err instanceof Error ? err.message : 'fetch error'})`);
    return null;
  }
  if (!res.ok) {
    addFinding(findings, 'P0', 'Homepage', `${PROD_ORIGIN}/ returned HTTP ${res.status}`);
    return null;
  }

  const headers = Object.fromEntries(res.headers.entries());
  const html = await res.text();
  const hsts = headers['strict-transport-security'] || '';
  const hasFullHsts = /includesubdomains/i.test(hsts) && /preload/i.test(hsts);

  if (!headers['x-frame-options']) {
    addFinding(findings, 'P1', 'Security', 'Missing X-Frame-Options header on homepage');
  }
  if (!hasFullHsts) {
    addFinding(findings, 'P1', 'Security', `HSTS header lacks includeSubDomains/preload (${hsts || 'none'})`);
  }
  if (!headers['content-security-policy']) {
    addFinding(findings, 'P1', 'Security', 'Missing Content-Security-Policy header');
  }

  const cfCache = headers['cf-cache-status'] || 'none';
  if (!/HIT|REVALIDATED|UPDATING/i.test(cfCache)) {
    addFinding(findings, 'P1', 'Edge Cache', `Homepage cf-cache-status is "${cfCache}" (enable Cloudflare Cache Rule for www.cafeqr.in HTML)`);
  }

  const hasMain = /<main[\s>]/i.test(html);
  const hasWebpPicture = /<picture[\s>]/i.test(html) && /\.webp/i.test(html);
  const upfrontRazorpay = /checkout\.razorpay\.com\/v1\/checkout\.js/i.test(html);

  if (!hasMain) addFinding(findings, 'P1', 'Accessibility', 'Homepage HTML lacks <main> landmark');
  if (!hasWebpPicture) addFinding(findings, 'P1', 'Assets', 'Homepage HTML not serving <picture> WebP assets yet');
  if (upfrontRazorpay) addFinding(findings, 'P1', 'Performance', 'Homepage still loads checkout.razorpay.com/v1/checkout.js upfront');

  return {
    cfCache,
    server: headers.server || 'unknown',
    hasSecurityHeaders: Boolean(headers['x-frame-options'] && headers['content-security-policy'] && hasFullHsts),
    hasMain,
    hasWebpPicture,
    lazyRazorpay: !upfrontRazorpay,
  };
}

/**
 * Checks canonical domain redirects, shortcut routes, robots.txt, llms.txt, and app.cafeqr.in.
 */
async function auditInfrastructureEndpoints(findings) {
  const redirectChecks = [
    { label: 'HTTPS Apex -> www', url: 'https://cafeqr.in/' },
    { label: 'HTTP Apex -> www', url: 'http://cafeqr.in/' },
    { label: '/login redirect', url: `${PROD_ORIGIN}/login` },
    { label: '/forgot-password redirect', url: `${PROD_ORIGIN}/forgot-password` },
    { label: '/signup redirect', url: `${PROD_ORIGIN}/signup` },
    { label: '/faq redirect', url: `${PROD_ORIGIN}/faq` },
  ];

  const redirectResults = await Promise.all(
    redirectChecks.map(async (chk) => {
      try {
        const r = await safeFetch(chk.url, { redirect: 'manual' });
        const location = r.headers.get('location') || '';
        const isRedirect = r.status >= 300 && r.status < 400;
        if (!isRedirect) {
          const sev = chk.url.includes('cafeqr.in/') && !chk.url.includes('www.') ? 'P0' : 'P1';
          addFinding(findings, sev, 'Redirects', `${chk.label} returned HTTP ${r.status} instead of 301/308`);
        }
        return { ...chk, status: r.status, location };
      } catch (err) {
        addFinding(findings, 'P0', 'Redirects', `${chk.label} errored (${err instanceof Error ? err.message : 'failed'})`);
        return { ...chk, status: 0, location: '' };
      }
    })
  );

  const staticAssets = [`${PROD_ORIGIN}/robots.txt`, `${PROD_ORIGIN}/llms.txt`];
  for (const url of staticAssets) {
    try {
      const r = await safeFetch(url);
      if (!r.ok) addFinding(findings, 'P0', 'Crawl File', `${url} returned HTTP ${r.status}`);
    } catch (err) {
      addFinding(findings, 'P0', 'Crawl File', `${url} unreachable (${err instanceof Error ? err.message : 'fetch error'})`);
    }
  }

  let appRobotsStatus = 0;
  try {
    const appRes = await safeFetch(`${APP_ORIGIN}/robots.txt`);
    appRobotsStatus = appRes.status;
    if (appRes.status === 401) {
      addFinding(findings, 'P1', 'Subdomain', `${APP_ORIGIN}/robots.txt returns HTTP 401 (consider serving public 200 Disallow: /)`);
    }
  } catch {
    addFinding(findings, 'P1', 'Subdomain', `${APP_ORIGIN}/robots.txt unreachable`);
  }

  return { redirectResults, appRobotsStatus };
}

function isoDateDaysAgo(days) {
  return new Date(Date.now() - days * 86400000).toISOString().split('T')[0];
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, idx);
  return `${val.toFixed(idx >= 2 ? 2 : 0)} ${units[idx]}`;
}

function parseGscRows(rows = []) {
  return rows.map((r) => ({
    key: r.keys?.[0] || '—',
    clicks: r.clicks || 0,
    impressions: r.impressions || 0,
    ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
    position: Number((r.position || 0).toFixed(1)),
  }));
}

/**
 * Fetches live Mobile and Desktop Lighthouse data from Google PageSpeed Insights v5 REST API.
 */
async function auditPageSpeed(findings) {
  if (SKIP_PSI) {
    return { skipped: true };
  }

  const key = (process.env.PSI_API_KEY || '').trim();
  const strategies = ['mobile', 'desktop'];
  const out = {};

  for (const strategy of strategies) {
    const api = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
    api.searchParams.set('url', `${PROD_ORIGIN}/`);
    api.searchParams.set('strategy', strategy);
    for (const cat of ['performance', 'accessibility', 'best-practices', 'seo']) {
      api.searchParams.append('category', cat);
    }
    if (key) api.searchParams.set('key', key);

    try {
      const res = await safeFetch(api.toString(), {}, 60000);
      if (!res.ok) {
        addFinding(findings, 'P1', 'PageSpeed', `${strategy} PSI API returned HTTP ${res.status}${res.status === 429 ? ' (add PSI_API_KEY to .env.local)' : ''}`);
        continue;
      }
      const json = await res.json();
      const cats = json.lighthouseResult?.categories || {};
      const audits = json.lighthouseResult?.audits || {};
      const perf = Math.round((cats.performance?.score ?? 0) * 100);
      const a11y = Math.round((cats.accessibility?.score ?? 0) * 100);
      const bp = Math.round((cats['best-practices']?.score ?? 0) * 100);
      const seo = Math.round((cats.seo?.score ?? 0) * 100);
      const clsVal = audits['cumulative-layout-shift']?.numericValue ?? 0;
      const fcpSec = ((audits['first-contentful-paint']?.numericValue ?? 0) / 1000).toFixed(2);
      const lcpSec = ((audits['largest-contentful-paint']?.numericValue ?? 0) / 1000).toFixed(2);
      const tbtMs = Math.round(audits['total-blocking-time']?.numericValue ?? 0);
      const siSec = ((audits['speed-index']?.numericValue ?? 0) / 1000).toFixed(1);
      const totalKb = Math.round((audits['total-byte-weight']?.numericValue ?? 0) / 1024);

      const opportunities = Object.values(audits)
        .filter(
          (a) =>
            a &&
            a.score !== null &&
            a.score < 0.9 &&
            (a.details?.overallSavingsBytes > 10240 ||
              a.details?.overallSavingsMs > 50 ||
              a.metricSavings?.LCP > 50 ||
              a.metricSavings?.FCP > 50)
        )
        .sort((a, b) => {
          const aMs = (a.metricSavings?.LCP || 0) + (a.details?.overallSavingsMs || 0);
          const bMs = (b.metricSavings?.LCP || 0) + (b.details?.overallSavingsMs || 0);
          return bMs - aMs || (b.details?.overallSavingsBytes || 0) - (a.details?.overallSavingsBytes || 0);
        })
        .slice(0, 3)
        .map((a) => {
          const ms = a.details?.overallSavingsMs || a.metricSavings?.LCP || a.metricSavings?.FCP;
          const kb = a.details?.overallSavingsBytes ? `${Math.round(a.details.overallSavingsBytes / 1024)} KiB` : '';
          const msLabel = ms ? `${Math.round(ms)} ms` : '';
          const note = [msLabel, kb].filter(Boolean).join(', ');
          return note ? `${a.title} (${note})` : a.title;
        });

      out[strategy] = {
        perf,
        a11y,
        bp,
        seo,
        cls: Number(clsVal.toFixed(3)),
        fcpSec,
        lcpSec,
        tbtMs,
        siSec,
        totalKb,
        opportunities,
      };

      if (strategy === 'mobile' && clsVal > 0.1) {
        addFinding(findings, 'P1', 'Core Web Vitals', `Mobile CLS is ${clsVal.toFixed(3)} (> 0.10 threshold)`);
      }
      if (totalKb > 2048) {
        addFinding(findings, 'P1', 'Payload Size', `${strategy} total payload is ${(totalKb / 1024).toFixed(1)} MB (target <= 2.0 MB)`);
      }
      if (seo < 100) {
        addFinding(findings, 'P1', 'Lighthouse SEO', `${strategy} SEO score is ${seo}/100`);
      }
    } catch (err) {
      addFinding(findings, 'P1', 'PageSpeed', `${strategy} PSI check timed out (${err instanceof Error ? err.message : 'error'})`);
    }
  }

  return out;
}

function summarizeCloudflareGroups(groups) {
  const totals = { requests: 0, cachedRequests: 0, pageViews: 0, bytes: 0, cachedBytes: 0, threats: 0, uniques: 0 };
  const statusBuckets = { s2xx: 0, s3xx: 0, s4xx: 0, s5xx: 0 };
  const errorCodes = new Map();
  const countries = new Map();
  const contentTypes = new Map();

  for (const g of groups) {
    const s = g.sum || {};
    totals.requests += s.requests || 0;
    totals.cachedRequests += s.cachedRequests || 0;
    totals.pageViews += s.pageViews || 0;
    totals.bytes += s.bytes || 0;
    totals.cachedBytes += s.cachedBytes || 0;
    totals.threats += s.threats || 0;
    totals.uniques += g.uniq?.uniques || 0;

    for (const row of s.responseStatusMap || []) {
      const code = Number(row.edgeResponseStatus || 0);
      const count = row.requests || 0;
      if (code >= 200 && code < 300) statusBuckets.s2xx += count;
      else if (code >= 300 && code < 400) statusBuckets.s3xx += count;
      else if (code >= 400 && code < 500) {
        statusBuckets.s4xx += count;
        errorCodes.set(code, (errorCodes.get(code) || 0) + count);
      } else if (code >= 500) {
        statusBuckets.s5xx += count;
        errorCodes.set(code, (errorCodes.get(code) || 0) + count);
      }
    }

    for (const c of s.countryMap || []) {
      const name = c.clientCountryName || 'Unknown';
      const prev = countries.get(name) || { country: name, requests: 0, threats: 0, bytes: 0 };
      prev.requests += c.requests || 0;
      prev.threats += c.threats || 0;
      prev.bytes += c.bytes || 0;
      countries.set(name, prev);
    }

    for (const t of s.contentTypeMap || []) {
      const name = t.edgeResponseContentTypeName || 'other';
      const prev = contentTypes.get(name) || { type: name, requests: 0, bytes: 0 };
      prev.requests += t.requests || 0;
      prev.bytes += t.bytes || 0;
      contentTypes.set(name, prev);
    }
  }

  return {
    totals,
    statusBuckets,
    topErrorCodes: [...errorCodes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5),
    topCountries: [...countries.values()].sort((a, b) => b.requests - a.requests).slice(0, 10),
    topContentTypes: [...contentTypes.values()].sort((a, b) => b.requests - a.requests).slice(0, 6),
  };
}

async function fetchCloudflareZoneConfig(token, zoneId) {
  const headers = { Authorization: `Bearer ${token}` };
  const result = { settings: null, cacheRules: null, note: null };

  try {
    const [settingsRes, cacheRes] = await Promise.all([
      safeFetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/settings`, { headers }),
      safeFetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/rulesets/phases/http_request_cache_settings/entrypoint`, { headers }),
    ]);

    if (settingsRes.ok) {
      const sJson = await settingsRes.json();
      const map = new Map((sJson.result || []).map((item) => [item.id, item.value]));
      result.settings = {
        rocketLoader: map.get('rocket_loader') ?? 'unknown',
        emailObfuscation: map.get('email_obfuscation') ?? 'unknown',
        http3: map.get('http3') ?? 'unknown',
        earlyHints: map.get('early_hints') ?? 'unknown',
        zeroRtt: map.get('0rtt') ?? 'unknown',
        alwaysUseHttps: map.get('always_use_https') ?? 'unknown',
        tls13: map.get('tls_1_3') ?? 'unknown',
        brotli: map.get('brotli') ?? 'unknown',
      };
    } else if (settingsRes.status === 403 || settingsRes.status === 401) {
      result.note = 'Add `Zone Settings: Read` & `Cache Rules: Read` permissions to Cloudflare token for live settings/cache-rule inspection.';
    }

    if (cacheRes.ok) {
      const cJson = await cacheRes.json();
      const rules = cJson.result?.rules || [];
      result.cacheRules = {
        total: rules.length,
        enabled: rules.filter((r) => r.enabled !== false).length,
        names: rules.slice(0, 5).map((r) => r.description || r.id || 'Unnamed Rule'),
      };
    } else if (cacheRes.status === 404) {
      result.cacheRules = { total: 0, enabled: 0, names: [] };
    }
  } catch {
    result.note = result.note || 'Cloudflare settings endpoint unreachable.';
  }

  return result;
}

async function fetchCloudflareHostBreakdown(token, zoneId) {
  const hostsQuery = `query($zoneTag:String!,$start:Time!,$end:Time!){
    viewer{zones(filter:{zoneTag:$zoneTag}){
      httpRequestsAdaptiveGroups(limit:12,orderBy:[count_DESC],filter:{datetime_geq:$start,datetime_lt:$end}){
        count
        dimensions{clientRequestHTTPHost}
      }
    }}
  }`;
  const err524Query = `query($zoneTag:String!,$start:Time!,$end:Time!){
    viewer{zones(filter:{zoneTag:$zoneTag}){
      httpRequestsAdaptiveGroups(limit:10,orderBy:[count_DESC],filter:{datetime_geq:$start,datetime_lt:$end,edgeResponseStatus:524}){
        count
        dimensions{clientRequestHTTPHost clientRequestPath}
      }
    }}
  }`;
  const err4xxQuery = `query($zoneTag:String!,$start:Time!,$end:Time!){
    viewer{zones(filter:{zoneTag:$zoneTag}){
      httpRequestsAdaptiveGroups(limit:12,orderBy:[count_DESC],filter:{datetime_geq:$start,datetime_lt:$end,edgeResponseStatus_in:[401,403,404]}){
        count
        dimensions{clientRequestHTTPHost edgeResponseStatus clientRequestPath}
      }
    }}
  }`;

  const runAdaptive = async (query, start, end) => {
    const res = await safeFetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { zoneTag: zoneId, start, end } }),
    });
    return res.json();
  };

  const end = new Date().toISOString();
  const windows = [
    { label: '7d', start: new Date(Date.now() - 7 * 86400000).toISOString() },
    { label: '24h', start: new Date(Date.now() - 24 * 3600000).toISOString() },
  ];

  for (const win of windows) {
    try {
      const [hRes, tRes, eRes] = await Promise.all([
        runAdaptive(hostsQuery, win.start, end),
        runAdaptive(err524Query, win.start, end),
        runAdaptive(err4xxQuery, win.start, end),
      ]);
      const firstErr = hRes.errors?.[0]?.message || tRes.errors?.[0]?.message || eRes.errors?.[0]?.message;
      if (firstErr) {
        if (win.label === '24h') return { note: firstErr };
        continue;
      }
      const mapRows = (res) => res?.data?.viewer?.zones?.[0]?.httpRequestsAdaptiveGroups || [];
      return {
        windowLabel: win.label,
        hosts: mapRows(hRes).map((r) => ({
          host: r.dimensions?.clientRequestHTTPHost || 'unknown',
          count: r.count || 0,
        })),
        timeouts524: mapRows(tRes).map((r) => ({
          host: r.dimensions?.clientRequestHTTPHost || 'unknown',
          path: r.dimensions?.clientRequestPath || '/',
          count: r.count || 0,
        })),
        errors4xx: mapRows(eRes).map((r) => ({
          host: r.dimensions?.clientRequestHTTPHost || 'unknown',
          status: r.dimensions?.edgeResponseStatus || 0,
          path: r.dimensions?.clientRequestPath || '/',
          count: r.count || 0,
        })),
      };
    } catch (err) {
      if (win.label === '24h') {
        return { note: err instanceof Error ? err.message : 'Host breakdown unavailable' };
      }
    }
  }
  return { note: 'Host breakdown unavailable' };
}

/**
 * Optional Layer 2 connector: Cloudflare 7d/28d GraphQL zone analytics, live config & per-host error breakdowns.
 */
async function fetchCloudflareStats() {
  const token = (process.env.CLOUDFLARE_API_TOKEN || '').trim();
  const zoneId = (process.env.CLOUDFLARE_ZONE_ID || '').trim();
  if (!token || !zoneId) return { configured: false };

  const since28 = isoDateDaysAgo(27);
  const since7 = isoDateDaysAgo(6);
  const until = isoDateDaysAgo(0);

  const richQuery = `query($zoneTag:String!,$since:Date!,$until:Date!){
    viewer{zones(filter:{zoneTag:$zoneTag}){
      httpRequests1dGroups(limit:30,orderBy:[date_ASC],filter:{date_geq:$since,date_leq:$until}){
        dimensions{date}
        sum{
          requests cachedRequests pageViews bytes cachedBytes threats
          responseStatusMap{edgeResponseStatus requests}
          countryMap{clientCountryName requests threats bytes}
          contentTypeMap{edgeResponseContentTypeName requests bytes}
        }
        uniq{uniques}
      }
    }}
  }`;

  const basicQuery = `query($zoneTag:String!,$since:Date!,$until:Date!){
    viewer{zones(filter:{zoneTag:$zoneTag}){
      httpRequests1dGroups(limit:30,orderBy:[date_ASC],filter:{date_geq:$since,date_leq:$until}){
        dimensions{date}
        sum{requests cachedRequests pageViews bytes cachedBytes}
      }
    }}
  }`;

  const runGraphql = async (query, since = since28) => {
    const res = await safeFetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { zoneTag: zoneId, since, until } }),
    });
    return res.json();
  };

  try {
    const [richData, zoneConfig, hostBreakdown] = await Promise.all([
      runGraphql(richQuery, since28),
      fetchCloudflareZoneConfig(token, zoneId),
      fetchCloudflareHostBreakdown(token, zoneId),
    ]);
    let data = richData;
    if (data.errors?.length) {
      data = await runGraphql(basicQuery, since28);
    }
    if (data.errors?.length) {
      data = await runGraphql(basicQuery, since7);
    }
    if (data.errors?.length) {
      return { configured: true, error: data.errors[0].message };
    }

    const groups = data?.data?.viewer?.zones?.[0]?.httpRequests1dGroups || [];
    const groups7 = groups.filter((g) => (g.dimensions?.date || '') >= since7);
    const summary28 = summarizeCloudflareGroups(groups);
    const summary7 = summarizeCloudflareGroups(groups7);

    return {
      configured: true,
      since28,
      since7,
      until,
      days28: groups.length,
      last28d: summary28,
      last7d: summary7.totals,
      zoneConfig,
      hostBreakdown,
    };
  } catch (err) {
    return { configured: true, error: err instanceof Error ? err.message : 'Cloudflare API failed' };
  }
}

function loadGoogleCredentials() {
  let clientEmail = (process.env.GSC_CLIENT_EMAIL || '').trim();
  let privateKey = (process.env.GSC_PRIVATE_KEY || '').trim();
  const keyPath = (process.env.GSC_SERVICE_ACCOUNT_JSON_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim();

  if (keyPath && fs.existsSync(path.resolve(PROJECT_ROOT, keyPath))) {
    const json = JSON.parse(fs.readFileSync(path.resolve(PROJECT_ROOT, keyPath), 'utf-8'));
    clientEmail = json.client_email || clientEmail;
    privateKey = json.private_key || privateKey;
  }

  return clientEmail && privateKey ? { clientEmail, privateKey } : null;
}

function signGoogleJwt(clientEmail, privateKeyPem, scope) {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const claim = Buffer.from(
    JSON.stringify({
      iss: clientEmail,
      scope,
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  ).toString('base64url');
  const signature = crypto.createSign('RSA-SHA256').update(`${header}.${claim}`).sign(privateKeyPem, 'base64url');
  return `${header}.${claim}.${signature}`;
}

function httpsJson(url, { method = 'GET', headers = {}, body = null, timeoutMs = 15000 } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body === null ? null : typeof body === 'string' ? body : JSON.stringify(body);
    const req = https.request(
      url,
      {
        method,
        headers: {
          'User-Agent': 'CafeQR-HealthMonitor/1.0 (+https://www.cafeqr.in)',
          ...(payload !== null ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf-8');
          let data = {};
          if (text) {
            try {
              data = JSON.parse(text);
            } catch {
              data = { rawText: text.slice(0, 200) };
            }
          }
          resolve({ status: res.statusCode || 0, ok: (res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300, data });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error(`Request timeout (${timeoutMs}ms)`)));
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

async function getGoogleAccessToken(creds, scope) {
  const assertion = signGoogleJwt(creds.clientEmail, creds.privateKey, scope);
  const tokRes = await httpsJson('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });
  const tokJson = tokRes.data;
  if (!tokJson.access_token) {
    throw new Error(tokJson.error_description || tokJson.error || `Google OAuth HTTP ${tokRes.status}`);
  }
  return tokJson.access_token;
}

async function queryGscAnalytics(siteUrl, token, body) {
  const res = await httpsJson(
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body,
    }
  );
  if (!res.ok) {
    throw new Error(res.data?.error?.message || `GSC HTTP ${res.status}`);
  }
  return res.data?.rows || [];
}

async function inspectGscUrls(siteUrl, token, paths) {
  const results = [];
  const urls = paths.map((p) => `${PROD_ORIGIN}${p}`);

  for (let i = 0; i < urls.length; i += 4) {
    const batch = urls.slice(i, i + 4);
    const settled = await Promise.all(
      batch.map(async (inspectionUrl) => {
        try {
          const res = await httpsJson('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: { inspectionUrl, siteUrl },
          });
          if (!res.ok) {
            return { url: inspectionUrl, error: res.data?.error?.message || `HTTP ${res.status}` };
          }
          const idx = res.data?.inspectionResult?.indexStatusResult || {};
          return {
            url: inspectionUrl,
            verdict: idx.verdict || 'UNKNOWN',
            coverageState: idx.coverageState || 'Unknown',
            lastCrawlTime: idx.lastCrawlTime ? idx.lastCrawlTime.split('T')[0] : '—',
            pageFetchState: idx.pageFetchState || '—',
          };
        } catch (err) {
          return { url: inspectionUrl, error: err instanceof Error ? err.message : 'Inspect failed' };
        }
      })
    );
    results.push(...settled);
  }
  return results;
}

/**
 * Optional Layer 2 connector: Google Search Console 28d analytics, devices, countries, pages, queries, sitemaps & URL inspection.
 */
async function fetchGscStats() {
  const creds = loadGoogleCredentials();
  if (!creds) return { configured: false };
  const siteUrl = (process.env.GSC_SITE_URL || 'sc-domain:cafeqr.in').trim();

  try {
    const token = await getGoogleAccessToken(creds, 'https://www.googleapis.com/auth/webmasters.readonly');
    const endDate = isoDateDaysAgo(2);
    const startDate = isoDateDaysAgo(29);

    const inspectPaths = [
      '/',
      '/compare/',
      '/pos-for-cafes/',
      '/pos-for-retail-stores/',
      '/pos-for-grocery-supermarkets/',
      '/pos-for-boutiques/',
      '/tools/gst-vat-bill-generator/',
      '/login',
    ];

    const [totalRows, deviceRows, countryRows, pageRows, queryRows, sitemapsRes, inspections] = await Promise.all([
      queryGscAnalytics(siteUrl, token, { startDate, endDate }),
      queryGscAnalytics(siteUrl, token, { startDate, endDate, dimensions: ['device'], rowLimit: 10 }),
      queryGscAnalytics(siteUrl, token, { startDate, endDate, dimensions: ['country'], rowLimit: 10 }),
      queryGscAnalytics(siteUrl, token, { startDate, endDate, dimensions: ['page'], rowLimit: 15 }),
      queryGscAnalytics(siteUrl, token, { startDate, endDate, dimensions: ['query'], rowLimit: 100 }),
      httpsJson(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/sitemaps`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      inspectGscUrls(siteUrl, token, inspectPaths),
    ]);

    const totalsRow = totalRows[0] || {};
    const parsedQueries = parseGscRows(queryRows);
    const sitemapsJson = sitemapsRes.ok ? sitemapsRes.data : { sitemap: [] };
    const sitemaps = (sitemapsJson.sitemap || []).map((sm) => {
      const web = (sm.contents || []).find((c) => c.type === 'web') || sm.contents?.[0] || {};
      return {
        path: sm.path,
        lastDownloaded: sm.lastDownloaded ? sm.lastDownloaded.split('T')[0] : '—',
        submitted: Number(web.submitted || 0),
        indexed: Number(web.indexed || 0),
        errors: Number(sm.errors || 0),
        warnings: Number(sm.warnings || 0),
      };
    });

    return {
      configured: true,
      siteUrl,
      startDate,
      endDate,
      totals: {
        clicks: totalsRow.clicks || 0,
        impressions: totalsRow.impressions || 0,
        ctr: Number(((totalsRow.ctr || 0) * 100).toFixed(2)),
        position: Number((totalsRow.position || 0).toFixed(1)),
      },
      devices: parseGscRows(deviceRows),
      countries: parseGscRows(countryRows),
      topPages: parseGscRows(pageRows).slice(0, 10),
      topQueries: [...parsedQueries].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 15),
      strikingDistance: parsedQueries
        .filter((r) => r.position >= 4 && r.position <= 20)
        .sort((a, b) => b.impressions - a.impressions)
        .slice(0, 10),
      sitemaps,
      inspections,
    };
  } catch (err) {
    return { configured: true, error: err instanceof Error ? err.message : 'GSC API failed' };
  }
}

async function fetchBingEndpoint(method, apiKey) {
  const bingSiteUrl = (process.env.BING_SITE_URL || `${PROD_ORIGIN}/`).trim();
  const url = `https://ssl.bing.com/webmaster/api.svc/json/${method}?siteUrl=${encodeURIComponent(bingSiteUrl)}&apikey=${encodeURIComponent(apiKey)}`;
  const res = await safeFetch(url);
  const json = await res.json();
  if (!res.ok || json.ErrorCode) {
    throw new Error(json.Message || `HTTP ${res.status}`);
  }
  return json.d;
}

/**
 * Optional Layer 2 connector: Microsoft Bing Webmaster Tools traffic, queries, crawl stats & quota.
 */
async function fetchBingStats() {
  const apiKey = (process.env.BING_WEBMASTER_API_KEY || '').trim();
  if (!apiKey) return { configured: false };

  try {
    const [trafficRes, queryRes, crawlRes, quotaRes] = await Promise.allSettled([
      fetchBingEndpoint('GetRankAndTrafficStats', apiKey),
      fetchBingEndpoint('GetQueryStats', apiKey),
      fetchBingEndpoint('GetCrawlStats', apiKey),
      fetchBingEndpoint('GetUrlSubmissionQuota', apiKey),
    ]);

    if (trafficRes.status === 'rejected') {
      return { configured: true, error: trafficRes.reason?.message || 'Bing API failed' };
    }

    const trafficRows = trafficRes.value || [];
    const last14 = trafficRows.slice(-14);
    const last30 = trafficRows.slice(-30);

    const queryMap = new Map();
    if (queryRes.status === 'fulfilled' && Array.isArray(queryRes.value)) {
      for (const r of queryRes.value) {
        const key = r.Query || '';
        if (!key) continue;
        const prev = queryMap.get(key) || { query: key, clicks: 0, impressions: 0, posSum: 0 };
        const imp = r.Impressions || 0;
        prev.clicks += r.Clicks || 0;
        prev.impressions += imp;
        prev.posSum += (r.AvgImpressionPosition || 0) * Math.max(imp, 1);
        queryMap.set(key, prev);
      }
    }
    const topQueries = [...queryMap.values()]
      .map((q) => ({
        query: q.query,
        clicks: q.clicks,
        impressions: q.impressions,
        avgPos: Number((q.posSum / Math.max(q.impressions, 1)).toFixed(1)),
      }))
      .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks)
      .slice(0, 10);

    const crawlRows = crawlRes.status === 'fulfilled' && Array.isArray(crawlRes.value) ? crawlRes.value : [];
    const latestCrawl = crawlRows.length ? crawlRows[crawlRows.length - 1] : null;
    const quota = quotaRes.status === 'fulfilled' ? quotaRes.value : null;

    return {
      configured: true,
      days14: last14.length,
      clicks14: last14.reduce((s, r) => s + (r.Clicks || 0), 0),
      impressions14: last14.reduce((s, r) => s + (r.Impressions || 0), 0),
      days30: last30.length,
      clicks30: last30.reduce((s, r) => s + (r.Clicks || 0), 0),
      impressions30: last30.reduce((s, r) => s + (r.Impressions || 0), 0),
      topQueries,
      crawl: latestCrawl
        ? {
          inIndex: latestCrawl.InIndex ?? 0,
          crawledPages: latestCrawl.CrawledPages ?? 0,
          crawlErrors: latestCrawl.CrawlErrors ?? 0,
          blockedByRobots: latestCrawl.BlockedByRobotsTxt ?? 0,
          code4xx: latestCrawl.Code4xx ?? 0,
          code5xx: latestCrawl.Code5xx ?? 0,
        }
        : null,
      quota: quota
        ? {
          daily: quota.DailyQuota ?? '—',
          monthly: quota.MonthlyQuota ?? '—',
        }
        : null,
    };
  } catch (err) {
    return { configured: true, error: err instanceof Error ? err.message : 'Bing API failed' };
  }
}

/**
 * Optional Layer 2 connector: Google Analytics 4 (GA4) Data API 28-day traffic & conversion events.
 */
async function fetchGa4Stats() {
  const rawPropertyId = (process.env.GA4_PROPERTY_ID || '').trim();
  if (!rawPropertyId) return { configured: false };
  const creds = loadGoogleCredentials();
  if (!creds) {
    return { configured: true, error: 'Missing Google service account JSON/email credentials in .env.local' };
  }

  const propertyId = rawPropertyId.replace(/^properties\//, '');
  const endpoint = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runReport`;

  try {
    const token = await getGoogleAccessToken(creds, 'https://www.googleapis.com/auth/analytics.readonly');
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const dateRanges = [{ startDate: '28daysAgo', endDate: 'today' }];

    const [overviewRes, eventsRes] = await Promise.all([
      httpsJson(endpoint, {
        method: 'POST',
        headers,
        body: {
          dateRanges,
          metrics: [
            { name: 'sessions' },
            { name: 'totalUsers' },
            { name: 'screenPageViews' },
            { name: 'engagementRate' },
            { name: 'eventCount' },
          ],
        },
      }),
      httpsJson(endpoint, {
        method: 'POST',
        headers,
        body: {
          dateRanges,
          dimensions: [{ name: 'eventName' }],
          metrics: [{ name: 'eventCount' }],
          orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }],
          limit: 15,
        },
      }),
    ]);

    if (!overviewRes.ok) {
      return { configured: true, error: overviewRes.data?.error?.message || `GA4 HTTP ${overviewRes.status}` };
    }

    const metricVals = overviewRes.data?.rows?.[0]?.metricValues || [];
    const eventsJson = eventsRes.ok ? eventsRes.data : { rows: [] };
    const events = (eventsJson.rows || []).map((r) => ({
      name: r.dimensionValues?.[0]?.value || '—',
      count: Number(r.metricValues?.[0]?.value || 0),
    }));

    return {
      configured: true,
      propertyId,
      sessions: Number(metricVals[0]?.value || 0),
      users: Number(metricVals[1]?.value || 0),
      pageViews: Number(metricVals[2]?.value || 0),
      engagementRate: Number((Number(metricVals[3]?.value || 0) * 100).toFixed(1)),
      eventCount: Number(metricVals[4]?.value || 0),
      events,
    };
  } catch (err) {
    return { configured: true, error: err instanceof Error ? err.message : 'GA4 API failed' };
  }
}

/**
 * Optional Layer 2 connector: Meta Ads Marketing API 30-day campaign spend & lead volume.
 */
async function fetchMetaAdsStats() {
  const token = (process.env.META_ACCESS_TOKEN || '').trim();
  const rawAccountId = (process.env.META_AD_ACCOUNT_ID || '').trim();
  if (!token || !rawAccountId) return { configured: false };

  const accountId = rawAccountId.startsWith('act_') ? rawAccountId : `act_${rawAccountId}`;
  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}/insights?date_preset=last_30d&fields=spend,impressions,clicks,ctr,cpc,actions`;

  try {
    const res = await safeFetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      return { configured: true, error: json.error?.message || `Meta API HTTP ${res.status}` };
    }

    const row = json.data?.[0];
    if (!row) {
      return { configured: true, accountId, spend: 0, impressions: 0, clicks: 0, ctr: 0, cpc: 0, leads: 0 };
    }

    const actions = Array.isArray(row.actions) ? row.actions : [];
    const leadAction = actions.find((a) => a.action_type === 'lead') || actions.find((a) => (a.action_type || '').includes('lead'));
    const leads = Number(leadAction?.value || 0);
    const spend = Number(row.spend || 0);

    return {
      configured: true,
      accountId,
      spend,
      impressions: Number(row.impressions || 0),
      clicks: Number(row.clicks || 0),
      ctr: Number(Number(row.ctr || 0).toFixed(2)),
      cpc: Number(Number(row.cpc || 0).toFixed(2)),
      leads,
      cpl: leads > 0 ? Number((spend / leads).toFixed(2)) : 0,
    };
  } catch (err) {
    return { configured: true, error: err instanceof Error ? err.message : 'Meta Ads API failed' };
  }
}

function escCell(val) {
  return String(val ?? '—').replace(/\|/g, '\\|');
}

function appendPageSpeedSection(lines, psi) {
  lines.push('', '## 2. Google PageSpeed Insights (`www.cafeqr.in`)');
  if (psi.skipped) {
    lines.push('- Skipped via `--skip-psi` flag.');
    return;
  }

  lines.push('| Strategy | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Speed Index | Payload |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const s of ['mobile', 'desktop']) {
    const d = psi[s];
    if (d) {
      lines.push(`| ${s.toUpperCase()} | **${d.perf}** | ${d.a11y} | ${d.bp} | ${d.seo} | ${d.fcpSec}s | ${d.lcpSec}s | ${d.tbtMs}ms | ${d.cls} | ${d.siSec}s | ${(d.totalKb / 1024).toFixed(2)} MB |`);
    } else {
      lines.push(`| ${s.toUpperCase()} | Unavailable | — | — | — | — | — | — | — | — | — |`);
    }
  }

  for (const s of ['mobile', 'desktop']) {
    const opps = psi[s]?.opportunities || [];
    if (opps.length) {
      lines.push(`- **${s.toUpperCase()} Top Opportunities:** ${opps.join(' | ')}`);
    }
  }
}

function appendCloudflareSection(lines, cf) {
  lines.push('', '### 3A. Cloudflare Edge Analytics & Zone Config');
  if (!cf.configured) {
    lines.push('- **Cloudflare API:** Skipped (set `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ZONE_ID` in `.env.local` to enable)');
    return;
  }
  if (cf.error) {
    lines.push(`- **Cloudflare Error:** ${cf.error}`);
    return;
  }

  const t28 = cf.last28d.totals;
  const t7 = cf.last7d;
  const pct7 = ((t7.cachedRequests / Math.max(t7.requests, 1)) * 100).toFixed(2);
  const pct28 = ((t28.cachedRequests / Math.max(t28.requests, 1)) * 100).toFixed(2);
  const bwPct28 = ((t28.cachedBytes / Math.max(t28.bytes, 1)) * 100).toFixed(2);
  const sb = cf.last28d.statusBuckets;

  lines.push(`- **7d (${cf.since7} → ${cf.until}):** ${t7.requests.toLocaleString()} requests | ${t7.cachedRequests.toLocaleString()} cached (${pct7}%) | ${formatBytes(t7.bytes)} served | ${t7.pageViews.toLocaleString()} pageviews`);
  lines.push(`- **28d (${cf.since28} → ${cf.until}):** ${t28.requests.toLocaleString()} requests | ${t28.cachedRequests.toLocaleString()} cached (${pct28}%) | ${formatBytes(t28.bytes)} served (${bwPct28}% bandwidth cached) | ${t28.uniques.toLocaleString()} uniques | ${t28.threats.toLocaleString()} threats`);
  lines.push(`- **28d HTTP Status Mix:** 2xx: ${sb.s2xx.toLocaleString()} | 3xx: ${sb.s3xx.toLocaleString()} | 4xx: ${sb.s4xx.toLocaleString()} | 5xx: ${sb.s5xx.toLocaleString()}${cf.last28d.topErrorCodes.length ? ` (Top errors: ${cf.last28d.topErrorCodes.map(([c, n]) => `${c}:${n.toLocaleString()}`).join(', ')})` : ''}`);

  const cfg = cf.zoneConfig;
  if (cfg?.settings) {
    const s = cfg.settings;
    lines.push(`- **Live Zone Settings:** Rocket Loader=\`${s.rocketLoader}\` | Email Obfuscation=\`${s.emailObfuscation}\` | HTTP/3=\`${s.http3}\` | Early Hints=\`${s.earlyHints}\` | 0-RTT=\`${s.zeroRtt}\` | Always HTTPS=\`${s.alwaysUseHttps}\` | TLS 1.3=\`${s.tls13}\` | Brotli=\`${s.brotli}\``);
  } else if (cfg?.note) {
    lines.push(`- **Live Zone Settings:** ${cfg.note}`);
  }
  if (cfg?.cacheRules) {
    lines.push(`- **Edge Cache Rules:** ${cfg.cacheRules.enabled}/${cfg.cacheRules.total} active${cfg.cacheRules.names.length ? ` (${cfg.cacheRules.names.join(', ')})` : ''}`);
  }

  if (cf.last28d.topCountries.length) {
    lines.push('', '| Country (28d) | Requests | Share | Bandwidth | Threats |', '| :--- | :--- | :--- | :--- | :--- |');
    for (const c of cf.last28d.topCountries) {
      const share = ((c.requests / Math.max(t28.requests, 1)) * 100).toFixed(1);
      lines.push(`| ${escCell(c.country)} | ${c.requests.toLocaleString()} | ${share}% | ${formatBytes(c.bytes)} | ${c.threats.toLocaleString()} |`);
    }
  }
  if (cf.last28d.topContentTypes.length) {
    lines.push(`- **Top Content Types (28d):** ${cf.last28d.topContentTypes.map((t) => `${t.type}: ${t.requests.toLocaleString()}`).join(' | ')}`);
  }

  const hb = cf.hostBreakdown;
  if (hb?.hosts?.length) {
    const hostTotal = hb.hosts.reduce((s, h) => s + h.count, 0) || 1;
    lines.push('', `| Hostname (${hb.windowLabel}) | Requests | Share |`, '| :--- | :--- | :--- |');
    for (const h of hb.hosts) {
      lines.push(`| ${escCell(h.host)} | ${h.count.toLocaleString()} | ${((h.count / hostTotal) * 100).toFixed(1)}% |`);
    }
  }
  if (hb?.timeouts524?.length) {
    lines.push('', `| Top \`524\` Timeout Path (${hb.windowLabel}) | Host | Count |`, '| :--- | :--- | :--- |');
    for (const row of hb.timeouts524) {
      lines.push(`| \`${escCell(row.path)}\` | ${escCell(row.host)} | ${row.count.toLocaleString()} |`);
    }
  }
  if (hb?.errors4xx?.length) {
    lines.push('', `| Top \`401/403/404\` Hotspot (${hb.windowLabel}) | Status | Host | Count |`, '| :--- | :--- | :--- | :--- |');
    for (const row of hb.errors4xx) {
      lines.push(`| \`${escCell(row.path)}\` | ${row.status} | ${escCell(row.host)} | ${row.count.toLocaleString()} |`);
    }
  }
  if (hb?.note) {
    lines.push(`- **Per-Host Breakdown Note:** ${hb.note}`);
  }
}

function appendGscSection(lines, gsc) {
  lines.push('', '### 3B. Google Search Console (Search, Sitemaps & URL Inspection)');
  if (!gsc.configured) {
    lines.push('- **Google Search Console API:** Skipped (set `GSC_SERVICE_ACCOUNT_JSON_PATH` in `.env.local` to enable)');
    return;
  }
  if (gsc.error) {
    lines.push(`- **GSC Error:** ${gsc.error}`);
    return;
  }

  const t = gsc.totals;
  lines.push(`- **28d Totals (${gsc.startDate} → ${gsc.endDate} · \`${gsc.siteUrl}\`):** **${t.clicks.toLocaleString()}** clicks | **${t.impressions.toLocaleString()}** impressions | **${t.ctr}%** CTR | Avg Position **${t.position}**`);

  if (gsc.devices.length) {
    lines.push('', '| Device | Clicks | Impressions | CTR | Avg Pos |', '| :--- | :--- | :--- | :--- | :--- |');
    for (const d of gsc.devices) {
      lines.push(`| ${escCell(d.key)} | ${d.clicks.toLocaleString()} | ${d.impressions.toLocaleString()} | ${d.ctr}% | ${d.position} |`);
    }
  }
  if (gsc.countries.length) {
    lines.push('', '| Top Country (GSC 28d) | Clicks | Impressions | CTR | Avg Pos |', '| :--- | :--- | :--- | :--- | :--- |');
    for (const c of gsc.countries) {
      lines.push(`| ${escCell(c.key.toUpperCase())} | ${c.clicks.toLocaleString()} | ${c.impressions.toLocaleString()} | ${c.ctr}% | ${c.position} |`);
    }
  }
  if (gsc.topPages.length) {
    lines.push('', '| Top Landing Page (28d) | Clicks | Impressions | CTR | Avg Pos |', '| :--- | :--- | :--- | :--- | :--- |');
    for (const p of gsc.topPages) {
      const shortUrl = p.key.replace(PROD_ORIGIN, '') || '/';
      lines.push(`| ${escCell(shortUrl)} | ${p.clicks.toLocaleString()} | ${p.impressions.toLocaleString()} | ${p.ctr}% | ${p.position} |`);
    }
  }
  if (gsc.topQueries.length) {
    lines.push('', '| Top Search Query (28d) | Clicks | Impressions | CTR | Avg Pos |', '| :--- | :--- | :--- | :--- | :--- |');
    for (const q of gsc.topQueries) {
      lines.push(`| ${escCell(q.key)} | ${q.clicks.toLocaleString()} | ${q.impressions.toLocaleString()} | ${q.ctr}% | ${q.position} |`);
    }
  }
  if (gsc.strikingDistance.length) {
    lines.push('', '| Striking-Distance Query (Pos 4–20) | Clicks | Impressions | Avg Pos |', '| :--- | :--- | :--- | :--- |');
    for (const q of gsc.strikingDistance) {
      lines.push(`| ${escCell(q.key)} | ${q.clicks.toLocaleString()} | ${q.impressions.toLocaleString()} | ${q.position} |`);
    }
  }
  if (gsc.sitemaps.length) {
    lines.push('', '| Sitemap | Submitted | Indexed | Errors | Last Read |', '| :--- | :--- | :--- | :--- | :--- |');
    for (const sm of gsc.sitemaps) {
      lines.push(`| ${escCell(sm.path)} | ${sm.submitted} | ${sm.indexed} | ${sm.errors} | ${sm.lastDownloaded} |`);
    }
  }
  if (gsc.inspections.length) {
    lines.push('', '| Inspected URL | Verdict | Coverage State | Page Fetch | Last Crawl |', '| :--- | :--- | :--- | :--- | :--- |');
    for (const ins of gsc.inspections) {
      const shortUrl = ins.url.replace(PROD_ORIGIN, '') || '/';
      if (ins.error) {
        lines.push(`| ${escCell(shortUrl)} | ERROR | ${escCell(ins.error)} | — | — |`);
      } else {
        lines.push(`| ${escCell(shortUrl)} | ${escCell(ins.verdict)} | ${escCell(ins.coverageState)} | ${escCell(ins.pageFetchState)} | ${ins.lastCrawlTime} |`);
      }
    }
  }
}

function appendBingSection(lines, bing) {
  lines.push('', '### 3C. Microsoft Bing Webmaster Tools');
  if (!bing.configured) {
    lines.push('- **Bing Webmaster API:** Skipped (set `BING_WEBMASTER_API_KEY` in `.env.local` to enable)');
    return;
  }
  if (bing.error) {
    lines.push(`- **Bing Error:** ${bing.error}`);
    return;
  }

  lines.push(`- **Search Traffic:** 14d: ${bing.clicks14.toLocaleString()} clicks / ${bing.impressions14.toLocaleString()} impressions | 30d: ${bing.clicks30.toLocaleString()} clicks / ${bing.impressions30.toLocaleString()} impressions`);
  if (bing.crawl) {
    const c = bing.crawl;
    lines.push(`- **Latest Crawl Snapshot:** In Index: ${c.inIndex} | Crawled: ${c.crawledPages} | Crawl Errors: ${c.crawlErrors} | 4xx: ${c.code4xx} | 5xx: ${c.code5xx} | Robots Blocked: ${c.blockedByRobots}`);
  }
  if (bing.quota) {
    lines.push(`- **URL Submission Quota:** Daily ${bing.quota.daily} | Monthly ${bing.quota.monthly}`);
  }
  if (bing.topQueries.length) {
    lines.push('', '| Top Bing Query | Clicks | Impressions | Avg Pos |', '| :--- | :--- | :--- | :--- |');
    for (const q of bing.topQueries) {
      lines.push(`| ${escCell(q.query)} | ${q.clicks.toLocaleString()} | ${q.impressions.toLocaleString()} | ${q.avgPos} |`);
    }
  }
}

function appendGrowthConnectorsSection(lines, ga4, meta) {
  lines.push('', '### 3D. Analytics & Paid Acquisition (GA4 & Meta Ads)');
  if (!ga4.configured) {
    lines.push('- **Google Analytics 4 (GA4):** Skipped (set `GA4_PROPERTY_ID` in `.env.local` to enable)');
  } else if (ga4.error) {
    lines.push(`- **GA4 Error:** ${ga4.error}`);
  } else {
    lines.push(`- **GA4 28d (Property \`${ga4.propertyId}\`):** ${ga4.sessions.toLocaleString()} sessions | ${ga4.users.toLocaleString()} users | ${ga4.pageViews.toLocaleString()} pageviews | ${ga4.engagementRate}% engagement | ${ga4.eventCount.toLocaleString()} events`);
    if (ga4.events.length) {
      lines.push(`- **Top GA4 Events (28d):** ${ga4.events.slice(0, 8).map((e) => `\`${e.name}\`: ${e.count.toLocaleString()}`).join(' | ')}`);
    }
  }

  if (!meta.configured) {
    lines.push('- **Meta Ads API:** Skipped (set `META_ACCESS_TOKEN` & `META_AD_ACCOUNT_ID` in `.env.local` to enable)');
  } else if (meta.error) {
    lines.push(`- **Meta Ads Error:** ${meta.error}`);
  } else {
    lines.push(`- **Meta Ads 30d (\`${meta.accountId}\`):** Spend ${meta.spend.toLocaleString()} | ${meta.impressions.toLocaleString()} impressions | ${meta.clicks.toLocaleString()} clicks (${meta.ctr}% CTR, CPC ${meta.cpc}) | ${meta.leads} leads${meta.cpl ? ` (CPL ${meta.cpl})` : ''}`);
  }
}

function formatReport({ timestamp, sitemap, edgeDom, infra, psi, cf, gsc, bing, ga4, meta, findings }) {
  const p0 = findings.filter((f) => f.severity === 'P0');
  const p1 = findings.filter((f) => f.severity === 'P1');
  const lines = [
    `# CafeQR Production Health Report (${timestamp.split('T')[0]})`,
    '',
    `- **Target Domain:** ${PROD_ORIGIN}`,
    `- **Generated At:** ${timestamp}`,
    `- **Summary:** **${p0.length} Critical (P0)** | **${p1.length} Warnings (P1)** | **${sitemap.healthy200}/${sitemap.totalUrls}** Sitemap URLs HTTP 200`,
    '',
    '## 1. Live Production Crawl & Edge Status',
    `- Sitemap URLs healthy (\`200 OK\`): **${sitemap.healthy200} / ${sitemap.totalUrls}**`,
    edgeDom
      ? `- Homepage Edge Cache (\`cf-cache-status\`): **${edgeDom.cfCache}** | Security Headers Complete: **${edgeDom.hasSecurityHeaders}** | WebP \`<picture>\`: **${edgeDom.hasWebpPicture}** | Lazy Razorpay: **${edgeDom.lazyRazorpay}** | \`<main>\`: **${edgeDom.hasMain}**`
      : '- Homepage inspection failed.',
    `- App Subdomain \`/robots.txt\` status: **HTTP ${infra.appRobotsStatus}**`,
    '',
    '| Redirect Check | HTTP Status | Location |',
    '| :--- | :--- | :--- |',
    ...infra.redirectResults.map((r) => `| ${r.label} | ${r.status} | ${r.location || '—'} |`),
  ];

  appendPageSpeedSection(lines, psi);

  lines.push('', '## 3. Authenticated Portal Connectors (Layer 2)');
  appendCloudflareSection(lines, cf);
  appendGscSection(lines, gsc);
  appendBingSection(lines, bing);
  appendGrowthConnectorsSection(lines, ga4, meta);

  lines.push('', '## 4. Prioritized Action Items');
  if (findings.length === 0) {
    lines.push('- ✅ All checks passed cleanly with zero P0 or P1 findings.');
  } else {
    for (const f of [...p0, ...p1]) {
      const icon = f.severity === 'P0' ? '🔴' : '🟡';
      lines.push(`- ${icon} **[${f.severity} · ${f.category}]** ${f.message}`);
    }
  }

  return lines.join('\n') + '\n';
}

/**
 * Authorizes the configured GSC service account as a verified Domain owner via Google Site Verification API.
 */
async function runGscSiteVerification(mode) {
  const creds = loadGoogleCredentials();
  if (!creds) {
    throw new Error('Missing gsc.service-account.json / Google credentials in .env.local');
  }
  const siteUrl = (process.env.GSC_SITE_URL || 'sc-domain:cafeqr.in').trim();
  const domain = siteUrl.replace(/^sc-domain:/, '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');

  const verifyToken = await getGoogleAccessToken(creds, 'https://www.googleapis.com/auth/siteverification');
  if (mode === 'token') {
    const res = await safeFetch('https://www.googleapis.com/siteVerification/v1/token', {
      method: 'POST',
      headers: { Authorization: `Bearer ${verifyToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ site: { type: 'INET_DOMAIN', identifier: domain }, verificationMethod: 'DNS_TXT' }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message || `SiteVerification token HTTP ${res.status}`);
    console.log(`\n✅ Google Site Verification TXT Record for ${domain}:`);
    console.log('   Type:    TXT');
    console.log('   Name:    @');
    console.log(`   Content: ${json.token}\n`);
    console.log('Next: Add that TXT record in Cloudflare DNS, wait ~30s, then run:\n  node scripts/audit-site.mjs --gsc-verify\n');
    return;
  }

  const verifyRes = await safeFetch('https://www.googleapis.com/siteVerification/v1/webResource?verificationMethod=DNS_TXT', {
    method: 'POST',
    headers: { Authorization: `Bearer ${verifyToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ site: { type: 'INET_DOMAIN', identifier: domain } }),
  });
  const verifyJson = await verifyRes.json();
  if (!verifyRes.ok) throw new Error(verifyJson.error?.message || `SiteVerification confirm HTTP ${verifyRes.status}`);

  const gscToken = await getGoogleAccessToken(creds, 'https://www.googleapis.com/auth/webmasters');
  const putRes = await safeFetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${gscToken}` },
  });
  if (!putRes.ok) {
    const errJson = await putRes.json().catch(() => ({}));
    throw new Error(errJson.error?.message || `GSC register site HTTP ${putRes.status}`);
  }
  console.log(`\n🎉 Verified & registered ${siteUrl} for ${creds.clientEmail}!\nOwners: ${(verifyJson.owners || []).join(', ')}\n`);
}

async function main() {
  loadLocalEnv();
  if (GSC_TOKEN || GSC_VERIFY) {
    await runGscSiteVerification(GSC_TOKEN ? 'token' : 'verify');
    return;
  }
  const findings = [];
  const timestamp = new Date().toISOString();

  console.log(`\n🔍 Monitoring live Production: ${PROD_ORIGIN}...\n`);

  const [sitemap, edgeDom, infra, psi, cf, gsc, bing, ga4, meta] = await Promise.all([
    auditSitemapRoutes(findings),
    auditHomepageEdgeAndDom(findings),
    auditInfrastructureEndpoints(findings),
    auditPageSpeed(findings),
    fetchCloudflareStats(),
    fetchGscStats(),
    fetchBingStats(),
    fetchGa4Stats(),
    fetchMetaAdsStats(),
  ]);

  const report = formatReport({ timestamp, sitemap, edgeDom, infra, psi, cf, gsc, bing, ga4, meta, findings });
  console.log(report);

  if (SAVE_REPORT) {
    const reportsDir = path.join(PROJECT_ROOT, 'reports');
    fs.mkdirSync(reportsDir, { recursive: true });
    const outPath = path.join(reportsDir, `health-${timestamp.split('T')[0]}.md`);
    fs.writeFileSync(outPath, report, 'utf-8');
    console.log(`📝 Saved health scorecard to ${path.relative(PROJECT_ROOT, outPath)}\n`);
  }

  const p0Count = findings.filter((f) => f.severity === 'P0').length;
  if (STRICT && p0Count > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ Monitor crashed:', err);
  process.exit(1);
});
