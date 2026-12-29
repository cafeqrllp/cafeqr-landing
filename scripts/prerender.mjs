import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');
const ssrDir = path.join(projectRoot, 'dist-ssr');

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const CLARITY_ID_PATTERN = /^[a-z0-9]+$/i;
const META_PIXEL_ID_PATTERN = /^\d{5,25}$/;

function buildAnalyticsHeadSnippet() {
  const gaId = (process.env.VITE_GA_MEASUREMENT_ID || '').trim();
  const clarityId = (process.env.VITE_CLARITY_PROJECT_ID || '').trim();
  const metaPixelId = (process.env.VITE_META_PIXEL_ID || '').trim();

  const gaLoader = gaId && GA_ID_PATTERN.test(gaId)
    ? `if(!d.getElementById('cafeqr-ga4-script')){w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};w.gtag('js',new Date());w.gtag('config','${gaId}');var gs=d.createElement('script');gs.id='cafeqr-ga4-script';gs.async=true;gs.src='https://www.googletagmanager.com/gtag/js?id=${gaId}';d.head.appendChild(gs);}`
    : '';
  const adLoaderParts = [];
  if (clarityId && CLARITY_ID_PATTERN.test(clarityId)) {
    adLoaderParts.push(
      `if(!d.getElementById('cafeqr-clarity-script')){w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments);};var cs=d.createElement('script');cs.id='cafeqr-clarity-script';cs.async=true;cs.src='https://www.clarity.ms/tag/${clarityId}';d.head.appendChild(cs);}`
    );
  }
  if (metaPixelId && META_PIXEL_ID_PATTERN.test(metaPixelId)) {
    adLoaderParts.push(
      `if(!d.getElementById('cafeqr-meta-pixel-script')){if(!w.fbq){var n=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments);};if(!w._fbq)w._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];}w.fbq('init','${metaPixelId}');w.fbq('track','PageView');var ms=d.createElement('script');ms.id='cafeqr-meta-pixel-script';ms.async=true;ms.src='https://connect.facebook.net/en_US/fbevents.js';d.head.appendChild(ms);}`
    );
  }

  const attrSnippet = `try{var prev=JSON.parse(w.sessionStorage.getItem('cafeqr_attribution_v1')||'{}');var qs=new URLSearchParams(w.location.search);var g=function(k){var v=qs.get(k);return v&&v.trim()?v.trim():undefined;};var r=d.referrer&&d.referrer.indexOf(w.location.hostname)===-1?d.referrer.slice(0,120):undefined;w.sessionStorage.setItem('cafeqr_attribution_v1',JSON.stringify({src:g('utm_source')||prev.src,med:g('utm_medium')||prev.med,camp:g('utm_campaign')||prev.camp,term:g('utm_term')||prev.term,content:g('utm_content')||prev.content,fbclid:g('fbclid')||prev.fbclid,gclid:g('gclid')||prev.gclid,ref:prev.ref||r,landing:prev.landing||w.location.pathname}));}catch(e){}`;

  const clickSnippet = `if(!w.__cqrDelegated&&w.location.pathname!=='/'&&w.location.pathname.indexOf('/tools/gst-vat-bill-generator')!==0){w.__cqrDelegated=1;d.addEventListener('click',function(ev){var t=ev.target&&ev.target.closest?ev.target.closest('a[href]'):null;if(!t)return;var href=t.getAttribute('href')||'';var p=w.location.pathname;var evName='';var fbName='';if(href.indexOf('wa.me/')!==-1){evName='whatsapp_demo_click';fbName='Contact';}else if(href.indexOf('pos.cafeqr.in/demo')!==-1){evName='cta_demo_click';}else if(href.indexOf('pos.cafeqr.in/login')!==-1){evName='pos_login_click';}else if(href==='/#pricing'||href==='#pricing'){evName='cta_pricing_click';fbName='ViewContent';}if(!evName)return;try{if(typeof w.gtag==='function')w.gtag('event',evName,{location:p});if(typeof w.clarity==='function')w.clarity('event',evName);if(fbName&&typeof w.fbq==='function')w.fbq('track',fbName,{content_name:p});}catch(e){}},true);}`;

  const hasTrackers = Boolean(gaLoader || adLoaderParts.length > 0);
  if (!hasTrackers) {
    return `\n  <script>(function(w,d){var h=w.location.hostname.toLowerCase();if(h!=='www.cafeqr.in'&&h!=='cafeqr.in')return;${attrSnippet}})(window,document);</script>\n`;
  }

  const adLoaders = adLoaderParts.join('');
  const consentSnippet = `var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}var isEea=/^Europe\\//i.test(tz);var choice='';try{choice=w.localStorage.getItem('cafeqr_consent_v1')||'';}catch(e){}function loadAds(){${adLoaders}}if(isEea&&choice!=='granted'){${gaId && GA_ID_PATTERN.test(gaId) ? `w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};w.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});` : ''}${gaLoader}if(!choice){d.addEventListener('DOMContentLoaded',function(){if(d.getElementById('cqr-consent-bar'))return;var bar=d.createElement('div');bar.id='cqr-consent-bar';bar.setAttribute('role','dialog');bar.setAttribute('aria-label','Cookie preferences');bar.style.cssText='position:fixed;left:16px;bottom:16px;z-index:9999;max-width:340px;background:#0F172A;color:#F8FAFC;padding:12px 14px;border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,0.28);font:500 12px/1.45 Inter,-apple-system,sans-serif;display:flex;flex-direction:column;gap:8px;';bar.innerHTML='<span>We use cookies for analytics &amp; ads. <a href="/privacy-policy/" style="color:#FDBA74;text-decoration:underline;">Privacy</a></span><div style="display:flex;gap:8px;justify-content:flex-end;"><button type="button" id="cqr-c-deny" style="background:transparent;color:#CBD5E1;border:1px solid #475569;border-radius:999px;padding:5px 12px;font:700 11px Inter,sans-serif;cursor:pointer;">Decline</button><button type="button" id="cqr-c-ok" style="background:#EA580C;color:#FFFFFF;border:0;border-radius:999px;padding:5px 14px;font:700 11px Inter,sans-serif;cursor:pointer;">Accept</button></div>';d.body.appendChild(bar);d.getElementById('cqr-c-deny').onclick=function(){try{w.localStorage.setItem('cafeqr_consent_v1','denied');}catch(e){}bar.remove();};d.getElementById('cqr-c-ok').onclick=function(){try{w.localStorage.setItem('cafeqr_consent_v1','granted');}catch(e){}if(typeof w.gtag==='function')w.gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});loadAds();bar.remove();};});}}else{${gaLoader}loadAds();}`;

  return `\n  <script>(function(w,d){var h=w.location.hostname.toLowerCase();if(h!=='www.cafeqr.in'&&h!=='cafeqr.in')return;${attrSnippet}${consentSnippet}${clickSnippet}})(window,document);</script>\n`;
}

function collectHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

async function run() {
  const ssrEntryPath = path.join(ssrDir, 'entry-server.js');
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error(`Missing SSR bundle at ${ssrEntryPath}`);
  }

  const distIndexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(distIndexPath)) {
    throw new Error(`Missing built index.html at ${distIndexPath}`);
  }

  const { render } = await import(pathToFileURL(ssrEntryPath).href);
  const appHtml = render();
  let indexHtml = fs.readFileSync(distIndexPath, 'utf-8');

  const rootMarker = '<div id="root"></div>';
  if (!indexHtml.includes(rootMarker)) {
    throw new Error(`Expected "${rootMarker}" placeholder inside dist/index.html`);
  }

  indexHtml = indexHtml.replace(rootMarker, `<div id="root">${appHtml}</div>`);
  fs.writeFileSync(distIndexPath, indexHtml, 'utf-8');

  const analyticsSnippet = buildAnalyticsHeadSnippet();
  if (analyticsSnippet) {
    const htmlFiles = collectHtmlFiles(distDir);
    for (const filePath of htmlFiles) {
      let content = fs.readFileSync(filePath, 'utf-8');
      if (!content.includes('cafeqr-ga4-script') && !content.includes('cafeqr-clarity-script') && !content.includes('cafeqr-meta-pixel-script') && content.includes('</head>')) {
        content = content.replace('</head>', `${analyticsSnippet}</head>`);
        fs.writeFileSync(filePath, content, 'utf-8');
      }
    }
    console.log(`✓ Injected build-time analytics tags across ${htmlFiles.length} HTML files.`);
  }

  fs.rmSync(ssrDir, { recursive: true, force: true });
  console.log('✓ Pre-rendered homepage HTML into dist/index.html cleanly.');
}

run().catch((err) => {
  console.error('❌ Prerender failed:', err);
  process.exit(1);
});
