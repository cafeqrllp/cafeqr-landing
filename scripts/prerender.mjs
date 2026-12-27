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

function buildAnalyticsHeadSnippet() {
  const gaId = (process.env.VITE_GA_MEASUREMENT_ID || '').trim();
  const clarityId = (process.env.VITE_CLARITY_PROJECT_ID || '').trim();
  const parts = [];

  if (gaId && GA_ID_PATTERN.test(gaId)) {
    parts.push(
      `if(!d.getElementById('cafeqr-ga4-script')){w.dataLayer=w.dataLayer||[];function gtag(){w.dataLayer.push(arguments);}w.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}');var gs=d.createElement('script');gs.id='cafeqr-ga4-script';gs.async=true;gs.src='https://www.googletagmanager.com/gtag/js?id=${gaId}';d.head.appendChild(gs);}`
    );
  }

  if (clarityId && CLARITY_ID_PATTERN.test(clarityId)) {
    parts.push(
      `if(!d.getElementById('cafeqr-clarity-script')){w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments);};var cs=d.createElement('script');cs.id='cafeqr-clarity-script';cs.async=true;cs.src='https://www.clarity.ms/tag/${clarityId}';d.head.appendChild(cs);}`
    );
  }

  if (parts.length === 0) return '';
  return `\n  <script>(function(w,d){var h=w.location.hostname.toLowerCase();if(h!=='www.cafeqr.in'&&h!=='cafeqr.in')return;${parts.join('')}})(window,document);</script>\n`;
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
      if (!content.includes('cafeqr-ga4-script') && !content.includes('cafeqr-clarity-script') && content.includes('</head>')) {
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
