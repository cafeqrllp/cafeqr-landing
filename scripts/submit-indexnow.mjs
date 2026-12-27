import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const sitemapPath = path.join(projectRoot, 'public', 'sitemap.xml');

const HOST = 'www.cafeqr.in';
const INDEXNOW_KEY = 'E9D204894F79E188DDB718BA419E3450';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

function extractUrlsFromSitemap(xmlContent) {
  const urls = [];
  const locRegex = /<loc>\s*(https?:\/\/[^<\s]+)\s*<\/loc>/gi;
  let match;
  while ((match = locRegex.exec(xmlContent)) !== null) {
    urls.push(match[1].trim());
  }
  return Array.from(new Set(urls));
}

async function main() {
  if (!fs.existsSync(sitemapPath)) {
    throw new Error(`Missing sitemap at ${sitemapPath}`);
  }

  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const urlList = extractUrlsFromSitemap(xml);
  if (urlList.length === 0) {
    throw new Error('No <loc> URLs found inside public/sitemap.xml');
  }

  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  console.log(`📡 Submitting ${urlList.length} URLs from sitemap.xml to IndexNow (${INDEXNOW_ENDPOINT})...`);
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const bodyText = await response.text().catch(() => '');
  if (response.ok) {
    console.log(`✅ IndexNow accepted ${urlList.length} URLs (HTTP ${response.status}).`);
  } else {
    throw new Error(`IndexNow submission failed (HTTP ${response.status}): ${bodyText || response.statusText}`);
  }
}

main().catch((err) => {
  console.error('❌ IndexNow error:', err.message);
  process.exit(1);
});
