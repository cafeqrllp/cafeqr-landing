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
  const snippets = [];

  if (gaId && GA_ID_PATTERN.test(gaId)) {
    snippets.push(
      `  <script id="cafeqr-ga4-script" async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>`,
      `  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');</script>`
    );
  }

  if (clarityId && CLARITY_ID_PATTERN.test(clarityId)) {
    snippets.push(
      `  <script id="cafeqr-clarity-script" async src="https://www.clarity.ms/tag/${clarityId}"></script>`,
      `  <script>window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments);};</script>`
    );
  }

  return snippets.length > 0 ? `\n${snippets.join('\n')}\n` : '';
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
