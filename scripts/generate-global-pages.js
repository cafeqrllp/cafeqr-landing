import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');
const WA_NUMBER = '917012120844';

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function waLink(msg) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

const HREFLANG_LINKS = `
  <link rel="alternate" hreflang="en-in" href="https://www.cafeqr.in/" />
  <link rel="alternate" hreflang="en-gb" href="https://www.cafeqr.in/pos-billing-software-uk/" />
  <link rel="alternate" hreflang="en-us" href="https://www.cafeqr.in/pos-billing-software-usa/" />
  <link rel="alternate" hreflang="en-ae" href="https://www.cafeqr.in/pos-billing-software-dubai/" />
  <link rel="alternate" hreflang="en-sg" href="https://www.cafeqr.in/pos-billing-software-singapore/" />
  <link rel="alternate" hreflang="en-my" href="https://www.cafeqr.in/pos-billing-software-malaysia/" />
  <link rel="alternate" hreflang="en-sa" href="https://www.cafeqr.in/pos-billing-software-saudi-arabia/" />
  <link rel="alternate" hreflang="x-default" href="https://www.cafeqr.in/" />`;

function renderPageShell({
  slug,
  title,
  description,
  keywords,
  ogTitle,
  bannerText,
  bannerCtaText,
  waMessage,
  schemaGraph,
  badge,
  h1,
  subtitle,
  primaryCtaText,
  mainSectionsHtml,
  faqs,
  includeHreflang = false,
}) {
  void bannerText;
  void bannerCtaText;
  if (escHtml(title).length > 60) {
    throw new Error(`Title too long (${escHtml(title).length} chars) for ${slug}: ${title}`);
  }
  if (escHtml(description).length > 155) {
    throw new Error(`Description too long (${escHtml(description).length} chars) for ${slug}: ${description}`);
  }

  const canonicalUrl = `https://www.cafeqr.in/${slug}/`;
  const demoHref = waLink(waMessage);

  const faqSchema = faqs && faqs.length > 0 ? {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  } : null;

  const fullGraph = [...schemaGraph, ...(faqSchema ? [faqSchema] : [])];
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': fullGraph }, null, 2);

  const faqHtml = faqs && faqs.length > 0 ? `
    <section class="faq-section">
      <h2>Frequently Asked Questions</h2>
      ${faqs.map((f) => `
      <details>
        <summary>${escHtml(f.q)}</summary>
        <p>${escHtml(f.a)}</p>
      </details>`).join('')}
    </section>` : '';

  return `<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(description)}">
  <meta name="keywords" content="${escHtml(keywords)}">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM Context">${includeHreflang ? HREFLANG_LINKS : ''}

  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="CafeQR POS & ERP">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="${escHtml(ogTitle || title)}">
  <meta property="og:description" content="${escHtml(description)}">
  <meta property="og:image" content="https://www.cafeqr.in/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://www.cafeqr.in/og-image.png">

  <!-- Icons & Mobile -->
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="shortcut icon" href="/logo.png">
  <link rel="apple-touch-icon" href="/logo.png">

  <script type="application/ld+json">
  ${jsonLd}
  </script>

  <style>
    :root {
      --primary: #F97316;
      --cta: #EA580C;
      --zinc-900: #0F172A;
      --zinc-800: #1E293B;
      --zinc-600: #475569;
      --zinc-500: #64748B;
      --zinc-200: #E2E8F0;
      --zinc-100: #F1F5F9;
      --zinc-50: #FAFAFA;
      --green-600: #15803D;
      --red-600: #DC2626;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.65;
      color: var(--zinc-900);
      background: var(--zinc-50);
      -webkit-font-smoothing: antialiased;
    }
    header.cqr-header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--zinc-200);
      padding: 0.85rem 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .cqr-brand { display: inline-flex; align-items: center; gap: 0.5rem; text-decoration: none; color: #0F172A; }
    .cqr-brand img { height: 36px; width: 36px; object-fit: contain; border-radius: 6px; }
    .cqr-brand-text { display: flex; flex-direction: column; line-height: 1; text-align: left; }
    .cqr-brand-text strong { font-size: 1.25rem; font-weight: 800; letter-spacing: -0.03em; color: #0F172A; }
    .cqr-brand-text span { font-size: 0.625rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.22em; color: #C2410C; margin-top: 2px; }
    .nav-actions { display: flex; align-items: center; gap: 0.6rem; }
    .btn-header {
      background: var(--cta);
      color: #fff;
      padding: 0.55rem 1.1rem;
      border-radius: 9999px;
      font-weight: 700;
      text-decoration: none;
      font-size: 0.82rem;
      transition: background 0.15s;
    }
    .btn-header:hover { background: var(--primary); }
    .btn-ghost {
      border: 1px solid var(--zinc-200);
      background: #fff;
      color: var(--zinc-900);
      padding: 0.5rem 0.95rem;
      border-radius: 9999px;
      font-weight: 700;
      text-decoration: none;
      font-size: 0.82rem;
    }
    @media (max-width: 520px) { .btn-ghost { display: none; } }
    .hero {
      max-width: 920px;
      margin: 0 auto;
      padding: 3.25rem 1.5rem 2rem;
      text-align: center;
    }
    .badge {
      display: inline-block;
      background: #FFF7ED;
      color: #C2410C;
      border: 1px solid #FED7AA;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 0.3rem 0.85rem;
      border-radius: 9999px;
      margin-bottom: 1rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    h1 {
      font-size: 2.35rem;
      font-weight: 900;
      line-height: 1.18;
      color: var(--zinc-900);
      margin-bottom: 1rem;
      letter-spacing: -0.02em;
    }
    .subtitle {
      font-size: 1.1rem;
      color: var(--zinc-600);
      max-width: 740px;
      margin: 0 auto 2rem;
    }
    .cta-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.85rem;
      margin-bottom: 1.5rem;
    }
    .btn-primary {
      background: #15803D;
      color: #fff;
      padding: 0.85rem 1.65rem;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 0.94rem;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      box-shadow: 0 4px 14px rgba(21, 128, 61, 0.24);
    }
    .btn-primary:hover { background: #16A34A; }
    .btn-secondary {
      background: var(--cta);
      color: #fff;
      padding: 0.85rem 1.65rem;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 0.94rem;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      box-shadow: 0 6px 18px rgba(234, 88, 12, 0.24);
    }
    .btn-secondary:hover { background: var(--primary); }
    .container { max-width: 1060px; margin: 0 auto 3.5rem; padding: 0 1.5rem; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.35rem; margin-bottom: 3rem; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 1.5rem; margin-bottom: 3rem; align-items: stretch; }
    .card {
      background: #fff;
      border-radius: 14px;
      padding: 1.6rem;
      border: 1px solid var(--zinc-200);
    }
    .card h3 { font-size: 1.12rem; font-weight: 800; margin-bottom: 0.5rem; color: var(--zinc-900); }
    .card p { color: var(--zinc-600); font-size: 0.92rem; }
    .section-title { font-size: 1.65rem; font-weight: 900; margin-bottom: 1.25rem; color: var(--zinc-900); text-align: center; }
    .table-wrap {
      background: #fff;
      border-radius: 16px;
      border: 1px solid var(--zinc-200);
      overflow-x: auto;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05);
      margin-bottom: 3rem;
    }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    th, td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--zinc-200); font-size: 0.92rem; }
    th { background: var(--zinc-100); font-weight: 800; color: var(--zinc-800); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.03em; }
    th.highlight { background: #FFF7ED; color: var(--primary-hover); border-bottom: 2px solid var(--primary); font-size: 0.95rem; text-transform: none; }
    td.highlight { background: #FFFDF9; font-weight: 700; color: var(--zinc-900); }
    .check { color: var(--green-600); font-weight: 800; }
    .receipt-box {
      background: #fff;
      border: 2px dashed #CBD5E1;
      border-radius: 14px;
      padding: 1.5rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.85rem;
      max-width: 390px;
      margin: 0 auto;
      box-shadow: 0 10px 24px rgba(0,0,0,0.06);
    }
    .r-head { text-align: center; border-bottom: 1px dashed #CBD5E1; padding-bottom: 0.75rem; margin-bottom: 0.75rem; }
    .r-row { display: flex; justify-content: space-between; margin-bottom: 0.35rem; gap: 0.75rem; }
    .r-total { border-top: 2px dashed #0F172A; margin-top: 0.75rem; padding-top: 0.65rem; font-weight: 800; font-size: 0.98rem; }
    .r-badge { text-align: center; margin-top: 0.85rem; padding: 0.35rem; background: #DCFCE7; color: #166534; font-weight: 800; border-radius: 6px; font-size: 0.76rem; }
    .pricing-box {
      background: linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%);
      border: 2px solid var(--primary);
      border-radius: 18px;
      padding: 2.25rem 1.5rem;
      text-align: center;
      margin: 2rem auto 3rem;
    }
    .price-val { font-size: 2.65rem; font-weight: 900; color: var(--zinc-900); margin: 0.5rem 0; }
    .faq-section { max-width: 900px; margin: 2.5rem auto 3.5rem; }
    .faq-section h2 { text-align: center; font-size: 1.65rem; font-weight: 900; margin-bottom: 1.5rem; }
    details {
      background: #fff;
      border: 1px solid var(--zinc-200);
      border-radius: 10px;
      padding: 1rem 1.25rem;
      margin-bottom: 0.85rem;
    }
    summary { font-weight: 700; cursor: pointer; font-size: 1rem; color: var(--zinc-900); }
    details p { margin-top: 0.65rem; color: var(--zinc-600); font-size: 0.92rem; }
    .cross-links {
      background: #fff;
      border: 1px solid var(--zinc-200);
      border-radius: 14px;
      padding: 1.5rem;
      margin-bottom: 2rem;
    }
    .cross-links h3 { font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--zinc-500); margin-bottom: 0.85rem; }
    .link-pills { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .link-pills a {
      background: var(--zinc-100);
      color: var(--zinc-800);
      text-decoration: none;
      padding: 0.4rem 0.8rem;
      border-radius: 9999px;
      font-size: 0.82rem;
      font-weight: 600;
    }
    .link-pills a:hover { background: #FFEDD5; color: #C2410C; }
    footer.cqr-footer { background: #FFFFFF; border-top: 1px solid var(--zinc-200); color: #475569; padding: 2.25rem 1.5rem; font-size: 0.82rem; }
    .cqr-footer-inner { max-width: 1060px; margin: 0 auto; display: flex; flex-direction: column; gap: 1rem; align-items: center; text-align: center; }
    .cqr-footer-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem 1.1rem; }
    .cqr-footer-links a { color: #334155; text-decoration: none; font-weight: 600; }
    .cqr-footer-links a:hover { color: #F97316; }
    .cqr-footer-socials { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; }
    .cqr-footer-socials a { width: 32px; height: 32px; border-radius: 9999px; background: #F1F5F9; border: 1px solid #E2E8F0; color: #475569; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
    .cqr-footer-socials a:hover { color: #F97316; background: #FFF7ED; border-color: #FED7AA; }
    .cqr-legal { color: #64748B; font-size: 0.78rem; }
    @media (max-width: 640px) {
      h1 { font-size: 1.75rem; }
      .subtitle { font-size: 0.98rem; }
      th, td { padding: 0.75rem; font-size: 0.84rem; }
    }
  </style>
</head>

<body>
  <header class="cqr-header">
    <a href="https://www.cafeqr.in/" class="cqr-brand">
      <img src="/logo.png" alt="CafeQR POS & ERP Logo" width="36" height="36">
      <div class="cqr-brand-text"><strong>CafeQR</strong><span>POS &amp; ERP</span></div>
    </a>
    <div class="nav-actions">
      <a href="/#pricing" class="btn-ghost">Pricing</a>
      <a href="https://pos.cafeqr.in/demo" class="btn-header">Try Live Demo</a>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="badge">${escHtml(badge)}</div>
      <h1>${escHtml(h1)}</h1>
      <p class="subtitle">${escHtml(subtitle)}</p>
      <div class="cta-row">
        <a href="https://pos.cafeqr.in/demo" class="btn-secondary">Try Free Live Demo &rarr;</a>
        <a href="${demoHref}" target="_blank" rel="noopener noreferrer" class="btn-primary">${escHtml(primaryCtaText)}</a>
      </div>
    </section>

    <div class="container">
      ${mainSectionsHtml}
      ${faqHtml}

      <div class="cross-links">
        <h3>Industry Solutions</h3>
        <div class="link-pills" style="margin-bottom:1rem;">
          <a href="/pos-for-restaurants/">Restaurants</a>
          <a href="/pos-for-cafes/">Cafes &amp; QSR</a>
          <a href="/pos-for-tea-stalls-chai-cafes/">Tea Stalls &amp; Chai</a>
          <a href="/pos-for-cloud-kitchens/">Cloud Kitchens</a>
          <a href="/pos-for-bakeries/">Bakeries</a>
          <a href="/pos-for-ice-cream-dessert-parlors/">Ice Cream &amp; Desserts</a>
          <a href="/pos-for-pizzerias/">Pizzerias</a>
          <a href="/pos-for-food-trucks/">Food Trucks</a>
          <a href="/pos-for-retail-stores/">Retail &amp; Kirana</a>
          <a href="/pos-for-grocery-supermarkets/">Grocery &amp; Supermarkets</a>
          <a href="/pos-for-boutiques/">Fashion &amp; Boutiques</a>
        </div>
        <h3>Free CafeQR Growth Tools &amp; Comparisons</h3>
        <div class="link-pills" style="margin-bottom:1rem;">
          <a href="/tools/aggregator-commission-calculator/">0% Commission Savings Calculator</a>
          <a href="/tools/gst-vat-bill-generator/">Free GST / VAT Bill Generator</a>
          <a href="/bluetooth-thermal-printer-billing/">Bluetooth Printer Guide</a>
          <a href="/compare/small-business-pos/">Small Business POS Comparison</a>
          <a href="/blog/best-pos-billing-software-2026/">Best POS Software 2027</a>
          <a href="/vs/loyverse/">CafeQR vs Loyverse</a>
          <a href="/vs/square/">CafeQR vs Square</a>
          <a href="/vs/toast/">CafeQR vs Toast</a>
          <a href="/vs/dotpe/">CafeQR vs DotPe</a>
          <a href="/vs/petpooja/">CafeQR vs Petpooja</a>
          <a href="/vs/vyapar/">CafeQR vs Vyapar</a>
          <a href="/vs/posist/">CafeQR vs Posist</a>
        </div>
        <h3>Global Hubs &amp; India Cities</h3>
        <div class="link-pills">
          <a href="/pos-billing-software-uk/">UK POS</a>
          <a href="/pos-billing-software-usa/">USA POS</a>
          <a href="/pos-billing-software-dubai/">Dubai UAE POS</a>
          <a href="/pos-billing-software-singapore/">Singapore POS</a>
          <a href="/pos-billing-software-malaysia/">Malaysia POS</a>
          <a href="/pos-billing-software-saudi-arabia/">Saudi Arabia POS</a>
          <a href="/pos-billing-software-kochi/">Kochi</a>
          <a href="/pos-billing-software-bangalore/">Bangalore</a>
          <a href="/pos-billing-software-calicut/">Calicut</a>
          <a href="/pos-billing-software-mumbai/">Mumbai</a>
          <a href="/pos-billing-software-chennai/">Chennai</a>
          <a href="/pos-billing-software-hyderabad/">Hyderabad</a>
          <a href="/pos-billing-software-delhi/">Delhi NCR</a>
          <a href="/pos-billing-software-pune/">Pune</a>
        </div>
      </div>
    </div>
  </main>

  <footer class="cqr-footer">
    <div class="cqr-footer-inner">
      <div class="cqr-brand">
        <img src="/logo.png" alt="CafeQR POS & ERP Logo" width="36" height="36">
        <div class="cqr-brand-text"><strong>CafeQR</strong><span>POS &amp; ERP</span></div>
      </div>
      <div class="cqr-footer-socials" aria-label="CafeQR social media profiles">
        <a href="https://www.youtube.com/@Cafe_QR" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a>
        <a href="https://www.instagram.com/cafe_qr_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg></a>
        <a href="https://www.facebook.com/profile.php?id=61582602114493" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a>
        <a href="https://www.threads.com/@cafe_qr_" target="_blank" rel="noopener noreferrer" aria-label="Threads" title="Threads"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32l-1.757-1.18c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"/></svg></a>
        <a href="https://www.linkedin.com/company/cafe-qr/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></a>
      </div>
      <div class="cqr-footer-links">
        <a href="https://www.cafeqr.in/">Home</a>
        <a href="/#pricing">Pricing</a>
        <a href="/compare/small-business-pos/">Compare POS</a>
        <a href="/tools/aggregator-commission-calculator/">Commission Calculator</a>
        <a href="/tools/gst-vat-bill-generator/">GST/VAT PDF Maker</a>
        <a href="/about/">About</a>
        <a href="/partners/">Partners</a>
        <a href="/privacy-policy/">Privacy Policy</a>
        <a href="/#terms">Terms</a>
      </div>
      <p class="cqr-legal">&copy; 2026 CafeQR LLP &bull; A SharpINtell Company &bull; Thrissur, Kerala, India &bull; +91 70121 20844</p>
    </div>
  </footer>
</body>
</html>`;
}

// ── 1. Global Competitors & Small Business Hub ────────────────────────────────
const vsPages = [
  {
    slug: 'compare/small-business-pos',
    title: 'Compare Small Business POS Systems (2027) | CafeQR',
    description: 'Compare small business POS systems side-by-side: CafeQR ($32/yr) vs Square, Loyverse & Toast. Get 0% delivery ordering & offline billing.',
    keywords: 'compare pos systems for small business, small business pos comparison, cafeqr vs square vs loyverse, affordable restaurant pos software',
    badge: '2027 Small Business Buyer Guide',
    h1: 'Compare POS Systems for Small Business (2027)',
    subtitle: 'Transparent feature and annual total-cost comparison across CafeQR, Square, Loyverse, Toast, Petpooja, and DotPe — built for independent restaurants, cafes, bakeries, and food shops worldwide.',
    bannerText: 'Stop overpaying $60–$165/month for POS add-ons. Run CafeQR on your own device for <strong>$32 USD / yr</strong>.',
    bannerCtaText: 'Check Your Savings',
    primaryCtaText: 'Book 5-Min Live Demo on WhatsApp',
    waMessage: 'Hi CafeQR! I am comparing POS systems for my small business and want a quick live demo.',
    rows: [
      ['Annual Software Pricing', '$32 USD / yr (₹2,499/yr IN)', '$0 base, $60+/mo Plus', 'Free base, paid add-ons/mo', '$69–$165+/mo per terminal'],
      ['Direct 0% Delivery Website', 'Included Free', 'Extra transaction & online fees', 'Not included natively', 'Extra monthly add-on'],
      ['Hardware Freedom', 'Any Android, iOS, Windows + ESC/POS', 'Proprietary / certified hardware', 'Supports tablets + printers', 'Proprietary Toast terminals'],
      ['Offline Billing Safeguard', '100% Offline mode + auto-sync', 'Limited queued offline payments', 'Works offline with sync', 'Limited offline queue'],
      ['Multi-Kitchen KOT & QR Menu', 'Included in core license', 'Paid Restaurants plan', 'Basic KDS (paid extra)', 'Higher-tier plan'],
    ],
    headers: ['Comparison Factor', 'CafeQR POS', 'Square POS', 'Loyverse', 'Toast POS'],
    summaryCards: [
      { title: 'Lowest 3-Year Total Cost', desc: 'At $32/year globally (or ₹2,499/year in India), small shops save $1,500–$3,500+ over 3 years compared to SaaS subscriptions charging $60–$120 per month.' },
      { title: 'Zero Aggregator Commission Website', desc: 'Unlike traditional counters that push customers back onto DoorDash, UberEats, Deliveroo, or Swiggy, CafeQR creates your own direct ordering web store free.' },
      { title: 'Use Hardware You Already Own', desc: 'Start immediately on an Android tablet, iPad, phone, or Windows laptop paired with any standard 58mm or 80mm thermal printer.' },
    ],
    faqs: [
      { q: 'Which small business POS system has the lowest total cost in 2026?', a: 'CafeQR costs $32 USD/year (₹2,499/year in India) with QR table ordering, kitchen KOT, inventory tracking, and a 0%-commission online delivery website included without per-module monthly bills.' },
      { q: 'How does CafeQR compare to Square or Loyverse for cafes?', a: 'Square charges monthly tiers for restaurant/cafe features plus payment processing lock-in, and Loyverse charges monthly per-feature add-ons for inventory and employee tracking. CafeQR bundles core POS, KOT, QR menus, and direct ordering at $32/year.' },
      { q: 'Can small businesses outside India buy CafeQR instantly?', a: 'Yes. The $32 USD/year Software-Only license activates globally in the US, UK, UAE, Singapore, Malaysia, Europe, and beyond on your existing Android, iOS, or Windows hardware.' },
    ],
  },
  {
    slug: 'vs/loyverse',
    title: 'CafeQR vs Loyverse: Full POS & Direct Delivery | CafeQR',
    description: 'Compare CafeQR vs Loyverse POS. Skip paid monthly add-ons and get free 0%-commission online delivery, table QR menus & multi-kitchen KOT for $32/yr.',
    keywords: 'Loyverse alternative, CafeQR vs Loyverse, Loyverse POS comparison, cafe POS with online ordering',
    badge: 'Global POS Alternative 2027',
    h1: 'CafeQR vs Loyverse: Flat Pricing + Free Direct Delivery',
    subtitle: 'Loyverse hooks users with a free basic app, then charges monthly per store for advanced inventory and add-ons — without giving you a commission-free online delivery storefront.',
    bannerText: 'Switching from Loyverse? Import your menu CSV in <strong>10 minutes</strong> + unlock 0% delivery ordering.',
    bannerCtaText: 'Switch Today',
    primaryCtaText: 'Chat on WhatsApp (Compare Live)',
    waMessage: 'Hi CafeQR! I am comparing CafeQR vs Loyverse and would like a quick walkthrough.',
    headers: ['Capability', 'CafeQR POS', 'Loyverse POS'],
    rows: [
      ['Online Ordering & Delivery Site', 'Included Free (0% Commission)', 'Requires third-party integrations'],
      ['Table QR Self-Ordering Menu', 'Built-in natively', 'Requires third-party add-ons'],
      ['Predictable Annual Cost', '$32 USD / year all core features', 'Add-ons priced monthly per store ($9–$25+/mo each)'],
      ['Kitchen KOT & Station Routing', 'Included', 'Requires separate KDS app / add-ons'],
      ['Customer Credit Ledger & Expense ERP', 'Included', 'Limited without extra tools'],
    ],
    summaryCards: [
      { title: 'Zero Monthly Add-On Creep', desc: 'Instead of paying separate monthly fees for inventory management and integrations, CafeQR gives cafés one flat annual license.' },
      { title: 'Turn Takeaway Diners Direct', desc: 'Replace third-party delivery links with your own branded delivery/pickup page at 0% commission.' },
      { title: 'Same Familiar Speed on Android/iOS', desc: 'Runs smoothly on Android tablets, smartphones, and Windows desktops with standard 58mm/80mm Bluetooth or USB ESC/POS printers.' },
    ],
    faqs: [
      { q: 'Is CafeQR better than Loyverse for restaurants and coffee shops?', a: 'If you want built-in tableside QR ordering, direct 0%-commission takeaway/delivery orders, and multi-station kitchen KOT without stacking monthly paid add-ons, CafeQR is purpose-built for hospitality.' },
      { q: 'Can I keep using my existing Bluetooth or LAN thermal printer?', a: 'Yes. Just like Loyverse, CafeQR works with universal ESC/POS 58mm and 80mm thermal printers over Bluetooth, USB, and Wi-Fi.' },
    ],
  },
  {
    slug: 'vs/square',
    title: 'CafeQR vs Square POS: Zero Lock-In | CafeQR',
    description: 'Compare CafeQR vs Square POS for cafes and small shops. Skip proprietary lock-in and monthly Plus fees with global $32/yr POS software.',
    keywords: 'Square POS alternative, CafeQR vs Square, small cafe billing software, zero lock-in POS',
    badge: 'Head-to-Head Comparison',
    h1: 'CafeQR vs Square POS: Keep Your Processor & Save $700+/yr',
    subtitle: 'Square locks merchants into Square payment processing fees and costly monthly Plus upgrades for restaurant features. CafeQR works anywhere with any gateway or local QR.',
    bannerText: 'Pay <strong>$32 USD / yr</strong> instead of $60+/mo for restaurant & cafe POS tools.',
    bannerCtaText: 'See Live Demo',
    primaryCtaText: 'Compare vs Square on WhatsApp',
    waMessage: 'Hi CafeQR! I am evaluating CafeQR as an alternative to Square POS.',
    headers: ['Comparison Factor', 'CafeQR POS', 'Square POS'],
    rows: [
      ['Subscription Pricing', '$32 USD / year flat', '$0 Free / $60+/month for Square for Restaurants Plus'],
      ['Payment Processor Freedom', 'Cash, local bank QR (UPI/PayNow/DuitNow), Razorpay, or any card terminal', 'Mandatory Square processing in supported regions only'],
      ['Global Availability', 'Works in 80+ countries (India, UK, US, UAE, SG, MY, KSA)', 'Restricted to select supported countries'],
      ['Offline Billing Resilience', 'Full offline billing + thermal print', 'Queued card limits & drops on extended outages'],
    ],
    summaryCards: [
      { title: 'No Country Restrictions', desc: 'Accept local digital QR wallets, card machines, and cash across India, UK, UAE, Southeast Asia, and North America without gateway blocks.' },
      { title: 'Built-In Kitchen & Floor Tools', desc: 'Get multi-kitchen KOT routing and table QR ordering without paying for an enterprise restaurant tier.' },
      { title: 'Direct Zero-Commission Takeaway', desc: 'Accept pickup and delivery orders directly online and sync instantly to your counter bill screen.' },
    ],
    faqs: [
      { q: 'Does CafeQR force a specific credit card processor like Square?', a: 'No. Use your existing bank card terminal, cash drawer, or regional QR wallet alongside CafeQR.' },
      { q: 'How much does CafeQR cost compared to Square for Restaurants?', a: 'Square for Restaurants Plus costs $60+/month ($720+/year) per location, whereas CafeQR Software-Only is $32 USD/year.' },
    ],
  },
  {
    slug: 'vs/toast',
    title: 'CafeQR vs Toast POS: No Contracts or Lock-In | CafeQR',
    description: 'Compare CafeQR vs Toast POS for cafes, pizzerias & small restaurants. Skip multi-year contracts & $69+/mo terminal fees with flat $32/yr POS.',
    keywords: 'Toast POS alternative, CafeQR vs Toast, affordable restaurant POS software, no contract POS',
    badge: 'Zero Lock-In Alternative',
    h1: 'CafeQR vs Toast: Skip Proprietary Hardware & Monthly Contracts',
    subtitle: 'Toast requires expensive proprietary Android terminals, payment processing commitments, and monthly per-location bills. CafeQR launches in 10 minutes on existing tablets.',
    bannerText: 'Save thousands on upfront terminal leases. Run CafeQR on your hardware at <strong>$32 USD/yr</strong>.',
    bannerCtaText: 'Book Live Walkthrough',
    primaryCtaText: 'Chat About Switching From Toast',
    waMessage: 'Hi CafeQR! I want to compare CafeQR vs Toast POS for my restaurant.',
    headers: ['Comparison Factor', 'CafeQR POS', 'Toast POS'],
    rows: [
      ['Contract Requirement', 'None — yearly software license, zero forced lock-in', 'Typical multi-year hardware & processing contracts'],
      ['Hardware Requirement', 'Any Android tablet, phone, iPad, or Windows PC', 'Proprietary Toast Flex/Go hardware only'],
      ['Direct Online Ordering', 'Included at 0% commission', 'Paid add-ons / diner order fees'],
      ['Setup & Menu Onboarding', '10-minute self/WhatsApp setup', 'Weeks of hardware shipping & implementation'],
    ],
    summaryCards: [
      { title: 'Plug-and-Play Hardware Freedom', desc: 'Use affordable off-the-shelf Android tablets and Epson/Star/Hoin ESC/POS printers instead of leased proprietary terminals.' },
      { title: 'Half-and-Half & Complex Modifiers Included', desc: 'Ideal for coffee shops, pizzerias, bakeries, and multi-station kitchens with zero module upsells.' },
      { title: '100% Offline Safeguard', desc: 'Keep printing kitchen tickets and customer checks smoothly even if venue Wi-Fi drops during peak dinner rush.' },
    ],
    faqs: [
      { q: 'Can single-location cafes use CafeQR without Toast-style monthly contracts?', a: 'Yes! CafeQR requires zero long-term contracts — activate your $32 USD/year software license immediately on your Android, Windows, or iPad device.' },
      { q: 'Does CafeQR support multiple kitchen stations like Toast?', a: 'Yes. Route food items to hot kitchen printers and bar/coffee tickets to barista printers automatically.' },
    ],
  },
  {
    slug: 'vs/posist',
    title: 'CafeQR vs Posist (Restroworks): Save 80% Yearly | CafeQR',
    description: 'Compare CafeQR vs Posist (Restroworks). Multi-branch cloud POS, kitchen KOT, inventory ERP & 0% delivery storefront at flat ₹2,499/yr ($32 USD).',
    keywords: 'Posist alternative, Restroworks alternative, CafeQR vs Posist, multi branch restaurant POS India',
    badge: 'High-ROI Switch 2027',
    h1: 'CafeQR vs Posist (Restroworks): Enterprise Speed at Transparent Pricing',
    subtitle: 'Posist (Restroworks) caters to large enterprise budgets with opaque custom quotes and high annual fees. CafeQR gives growing outlets multi-branch control at flat transparent pricing.',
    bannerText: 'Growing beyond 1 outlet? Save up to 80% in annual POS license cost — <strong>₹2,499/yr ($32 USD)</strong>.',
    bannerCtaText: 'Compare Multi-Branch Setup',
    primaryCtaText: 'Chat on WhatsApp (Free Demo)',
    waMessage: 'Hi CafeQR! I want to compare CafeQR vs Posist (Restroworks) for my outlets.',
    headers: ['Comparison Factor', 'CafeQR POS', 'Posist (Restroworks)'],
    rows: [
      ['Transparent Pricing', '₹2,499/yr ($32 USD) Software or ₹4,999 Starter Kit', 'Custom enterprise quotes (₹20,000–₹45,000+/yr per outlet)'],
      ['Go-Live Time', 'Under 30 minutes', 'Multi-week enterprise onboarding'],
      ['Multi-Branch Admin Control', 'Centralized cloud menu sync & live outlet reports', 'Enterprise cloud modules'],
      ['Direct Zero-Commission Ordering', 'Built-in website included free', 'Additional module costs'],
    ],
    summaryCards: [
      { title: 'Scale Branches Without Budget Shock', desc: 'Open outlet #2, #3, or #10 with unified menu management and mobile owner tracking at a fraction of enterprise POS renewals.' },
      { title: 'Full GST, Recipe ERP & KOT Included', desc: 'No gated features — get CGST/SGST tax invoices, kitchen display/print routing, and customer Khata on day one.' },
      { title: 'Instant WhatsApp Support', desc: 'Get direct human assistance in minutes rather than waiting on tiered enterprise support tickets.' },
    ],
    faqs: [
      { q: 'Can CafeQR manage multiple restaurant branches like Posist?', a: 'Yes! You can centrally manage menus, staff roles, taxes, and real-time sales across all branches from one admin portal.' },
      { q: 'How long does it take to switch from Posist to CafeQR?', a: 'Share your existing menu spreadsheet or photos with our onboarding team and your new outlet workspace is ready within 30 minutes.' },
    ],
  },
];

// ── 2. Global Country Hubs (Targeting Countries.csv Demand) ──────────────────
const countryPages = [
  {
    slug: 'pos-billing-software-uk',
    country: 'GB',
    locality: 'London',
    regionName: 'United Kingdom',
    title: 'Cafe & Restaurant POS UK ($32/yr) | CafeQR',
    description: 'UK restaurant and coffee shop POS software with 20% VAT billing, table QR menus, kitchen KOT and 0% commission direct takeaway at $32 USD/yr.',
    keywords: 'cafe pos software uk, restaurant billing system london, epos software small business uk, zero commission delivery uk, qr menu uk',
    badge: 'UK 20% VAT • Deliveroo Alternative',
    h1: 'Cafe & Restaurant EPOS Software in the UK ($32/yr)',
    subtitle: 'Built for independent coffee shops, gastropubs, bakeries, and takeaways in London, Manchester, Birmingham, and Edinburgh. Full 20% VAT invoicing, wireless receipt printing, and 0%-commission direct takeaway orders.',
    bannerText: '🇬🇧 <strong>UK Hospitality Offer:</strong> Cut Deliveroo & UberEats commissions with your own direct store at <strong>$32 USD/yr</strong> (~£25 est., billed in USD).',
    localPriceHint: '~£25/yr est., billed in USD via Razorpay',
    bannerCtaText: 'Claim UK License',
    primaryCtaText: 'WhatsApp Live UK Demo',
    waMessage: 'Hi CafeQR! I run a cafe/restaurant in the UK and want a demo of your EPOS & 0% delivery store.',
    taxLabel: 'UK 20% VAT Receipts',
    taxDesc: 'Clean itemized 20% UK VAT breakdowns with company registration & VAT number fields printed on every 58mm/80mm thermal customer receipt.',
    aggText: 'Reclaim 30% from Deliveroo, UberEats & JustEat',
    aggDesc: 'Every takeaway order placed through your CafeQR QR code or direct storefront pays 0% platform commission into your business.',
    receiptHeader: 'SHOREDITCH ROASTERY & BAKE',
    receiptSub: 'Redchurch St • London E2',
    receiptItems: [
      { name: '2x Flat White (Oat Milk)', price: '£7.60' },
      { name: '1x Almond Croissant', price: '£4.20' },
      { name: '1x Avocado Sourdough', price: '£9.50' },
    ],
    receiptSubtotal: '£21.30',
    receiptTax: '£3.55 (Incl. 20% UK VAT)',
    receiptTotal: '£21.30',
    receiptPaid: 'PAID VIA CARD / APPLE PAY',
    faqs: [
      { q: 'Can UK cafes use CafeQR with existing iPads, Android tablets, or Epson printers?', a: 'Yes! CafeQR runs on Android, iPad/iOS, Windows, and ChromeOS, connecting over Bluetooth, USB, or LAN to standard ESC/POS printers like Epson, Star Micronics, and generic 80mm/58mm receipt printers.' },
      { q: 'How much does the CafeQR EPOS cost in the UK?', a: 'Just $32 USD/year (approx. £25/year) for the full Software-Only License — no hidden monthly charges. Hardware courier shipping is quoted on WhatsApp if needed.' },
      { q: 'Does CafeQR support offline billing if shop Wi-Fi drops?', a: 'Yes. Orders and thermal receipts continue printing locally in offline mode and sync automatically once connectivity resumes.' },
    ],
  },
  {
    slug: 'pos-billing-software-usa',
    country: 'US',
    locality: 'New York',
    regionName: 'United States',
    title: 'Small Cafe & Restaurant POS USA ($32/yr) | CafeQR',
    description: 'Affordable US restaurant, cafe and food truck POS at $32/yr. State sales tax, kitchen KOT, QR ordering and 0% commission pickup vs DoorDash.',
    keywords: 'small restaurant pos software usa, coffee shop pos system us, food truck pos cost, zero commission online ordering usa, square alternative us',
    badge: 'US State Tax • No Contracts • $32/yr',
    h1: 'Affordable Cafe & Small Restaurant POS in the USA ($32/yr)',
    subtitle: 'Skip $60–$165/month POS contracts for your coffee shop, bakery, pizzeria, or food truck. Run fast counter checkout, state sales tax receipts, kitchen tickets, and commission-free direct pickup.',
    bannerText: '🇺🇸 <strong>US Independent Cafes:</strong> Save $700+/yr vs Square Plus & Toast. Launch your POS & 0% direct ordering for <strong>$32/yr</strong>.',
    localPriceHint: '~$2.67/mo equivalent, billed yearly in USD',
    bannerCtaText: 'Activate Now',
    primaryCtaText: 'WhatsApp Live US Demo',
    waMessage: 'Hi CafeQR! I run a food business in the US and want to test CafeQR POS.',
    taxLabel: 'Flexible State & City Sales Tax',
    taxDesc: 'Configure state, county, and municipal tax rates once — automatically calculated across dine-in, counter takeaway, and direct online orders.',
    aggText: 'Stop Paying 30% to DoorDash, UberEats & Grubhub',
    aggDesc: 'Print direct pickup QR codes on every coffee cup and receipt bag so repeat customers order directly from you at 0% marketplace commission.',
    receiptHeader: 'BROOKLYN BREW & BAGEL CO.',
    receiptSub: 'Bedford Ave • Brooklyn, NY',
    receiptItems: [
      { name: '2x Cold Brew (16oz)', price: '$10.50' },
      { name: '1x Bacon Egg & Cheese Bagel', price: '$8.50' },
      { name: '1x Blueberry Muffin', price: '$4.25' },
    ],
    receiptSubtotal: '$23.25',
    receiptTax: '$2.06 (NY Sales Tax 8.875%)',
    receiptTotal: '$25.31',
    receiptPaid: 'PAID VIA CARD / TAP TO PAY',
    faqs: [
      { q: 'Is CafeQR compatible with US thermal printers like Star and Epson?', a: 'Yes. Any standard 58mm or 80mm USB, Ethernet, or Bluetooth ESC/POS thermal printer connects smoothly to CafeQR.' },
      { q: 'What is included in the $32/year US software license?', a: 'You get the full POS register, modifiers engine, kitchen KOT routing, QR code table ordering, expense/cash tracking, and a 0%-commission direct online ordering site.' },
      { q: 'Are there long-term contracts or cancellation fees?', a: 'Zero contracts. You pay a simple annual license of $32 USD and can use your own hardware and card terminals.' },
    ],
  },
  {
    slug: 'pos-billing-software-dubai',
    country: 'AE',
    locality: 'Dubai',
    regionName: 'United Arab Emirates',
    title: 'Dubai UAE Cafe & Restaurant POS ($32/yr) | CafeQR',
    description: 'UAE FTA 5% VAT compliant POS software for Dubai cafes and kitchens. Reclaim Talabat commissions with 0% direct ordering at $32 USD/yr.',
    keywords: 'restaurant pos dubai, cafe billing software uae, food court billing software uae, qr code payment restaurant uae, zero commission delivery uae',
    badge: 'UAE 5% FTA VAT • Talabat Alternative',
    h1: 'Restaurant & Cafe POS Billing Software in Dubai & UAE',
    subtitle: 'Built for cafes, cafeterias, cloud kitchens, and restaurants across Dubai, Abu Dhabi, and Sharjah. Full 5% FTA VAT & TRN invoices, kitchen KOT routing, and a 0%-commission delivery website.',
    bannerText: '🇦🇪 <strong>UAE Cafes & Restaurants:</strong> 5% FTA VAT compliant invoicing + 0% Talabat/Deliveroo alternative at <strong>$32 USD/yr</strong> (~AED 119 est., billed in USD).',
    localPriceHint: '~AED 119/yr est., billed in USD via Razorpay',
    bannerCtaText: 'Get Live UAE Demo',
    primaryCtaText: 'WhatsApp Dubai Support',
    waMessage: 'Hi CafeQR! I want a live demo of CafeQR POS for my restaurant/cafe in Dubai UAE.',
    taxLabel: 'UAE FTA 5% VAT & TRN Invoicing',
    taxDesc: 'Prints your registered TRN number and 5% FTA VAT tax summary cleanly on every 58mm and 80mm thermal bill for smooth quarterly audits.',
    aggText: 'Save 30%+ vs Talabat, Deliveroo & Noon Food',
    aggDesc: 'Launch your own direct WhatsApp & web ordering site in 10 minutes so repeat customers in Dubai Marina, Deira, and JLT order without commission cuts.',
    receiptHeader: 'KARAK & CO. CAFETERIA LLC',
    receiptSub: 'TRN: 100482910400003 • Dubai',
    receiptItems: [
      { name: '4x Saffron Karak Chai', price: 'AED 20.00' },
      { name: '2x Chicken Oman Chips Parotta', price: 'AED 24.00' },
      { name: '1x Kunafa Cheese Toast', price: 'AED 18.00' },
    ],
    receiptSubtotal: 'AED 62.00',
    receiptTax: 'AED 3.10 (UAE VAT 5%)',
    receiptTotal: 'AED 65.10',
    receiptPaid: 'PAID VIA CARD / APPLE PAY',
    faqs: [
      { q: 'Does CafeQR print UAE FTA 5% VAT invoices with TRN numbers?', a: 'Yes! Enter your UAE TRN once in CafeQR settings and every thermal customer invoice shows 5% VAT calculation and your TRN automatically.' },
      { q: 'How much does CafeQR cost in Dubai and UAE?', a: 'Our global Software-Only License costs $32 USD/year (approx. AED 119/yr) and runs on your Android tablets, iPads, Windows PCs, and thermal printers. For couriered hardware quotes, message us directly on WhatsApp.' },
      { q: 'Does it work offline in busy UAE food courts and cafeterias?', a: 'Yes, 100% offline billing safeguard ensures uninterrupted counter bills and kitchen KOT tickets.' },
    ],
  },
  {
    slug: 'pos-billing-software-singapore',
    country: 'SG',
    locality: 'Singapore',
    regionName: 'Singapore',
    title: 'Singapore Cafe & F&B POS ($32/yr) | CafeQR',
    description: 'Fast POS and QR ordering for Singapore cafes and hawker stalls. 9% GST compliant, PayNow friendly and 0% GrabFood fees at $32 USD/yr.',
    keywords: 'cafe pos singapore, restaurant billing software sg, hawker pos system, 9 percent gst pos software, zero commission food ordering singapore',
    badge: 'Singapore 9% GST • GrabFood Alternative',
    h1: 'Cafe & F&B POS Billing Software in Singapore ($32/yr)',
    subtitle: 'Powering specialty coffee bars, bakeries, cloud kitchens, and hawker stalls across Singapore. Supports 9% GST, fast counter billing, QR self-ordering, and 0%-commission direct takeaway.',
    bannerText: '🇸🇬 <strong>Singapore F&B Special:</strong> Replace high GrabFood & Deliveroo fees with 0% direct ordering for <strong>$32 USD/yr</strong> (~S$43 est., billed in USD).',
    localPriceHint: '~S$43/yr est., billed in USD via Razorpay',
    bannerCtaText: 'Activate Global License',
    primaryCtaText: 'WhatsApp Live SG Demo',
    waMessage: 'Hi CafeQR! I run an F&B outlet in Singapore and want to try CafeQR POS.',
    taxLabel: 'Singapore 9% GST Ready',
    taxDesc: 'Set inclusive or exclusive 9% GST and service charge calculations cleanly across counter, QR dine-in, and takeaway orders.',
    aggText: 'Keep Margin Out of GrabFood & Foodpanda',
    aggDesc: 'Encourage office regulars to order pickup directly via QR link and skip 30% platform deductions.',
    receiptHeader: 'TIONG BAHRU ESPRESSO BAR',
    receiptSub: 'Seng Poh Rd • Singapore 168891',
    receiptItems: [
      { name: '2x Iced Oat Latte', price: 'S$13.00' },
      { name: '1x Kaya Brioche Toast', price: 'S$5.50' },
    ],
    receiptSubtotal: 'S$18.50',
    receiptTax: 'S$1.53 (Incl. 9% GST)',
    receiptTotal: 'S$18.50',
    receiptPaid: 'PAID VIA PAYNOW QR / NETS',
    faqs: [
      { q: 'Does CafeQR support 9% GST and PayNow QR settlement in Singapore?', a: 'Yes. Configure 9% GST (inclusive or exclusive) and display your shop PayNow QR code alongside Cash and Card tracking.' },
      { q: 'How quickly can a Singapore cafe launch CafeQR?', a: 'In under 15 minutes using any Android tablet, iPad, or Windows laptop paired with a standard 58mm/80mm thermal printer.' },
    ],
  },
  {
    slug: 'pos-billing-software-malaysia',
    country: 'MY',
    locality: 'Kuala Lumpur',
    regionName: 'Malaysia',
    title: 'Malaysia Cafe & Restaurant POS ($32/yr) | CafeQR',
    description: 'Malaysia cafe, kopitiam and restaurant POS. SST billing, DuitNow QR, kitchen KOT and 0% direct delivery vs GrabFood for $32 USD/yr.',
    keywords: 'cafe pos system malaysia, restaurant billing software kuala lumpur, kopitiam pos system, zero commission food delivery malaysia',
    badge: 'Malaysia F&B • SST & DuitNow Ready',
    h1: 'Cafe & Restaurant POS Software in Malaysia ($32/yr)',
    subtitle: 'Designed for Kuala Lumpur, Penang, and Johor Bahru specialty cafes, kopitiams, bakeries, and food trucks. Fast counter checkout, SST support, kitchen KOT, and 0%-commission direct ordering.',
    bannerText: '🇲🇾 <strong>Malaysia F&B Owners:</strong> Stop losing margin to GrabFood & foodpanda. Start direct QR ordering for <strong>$32 USD/yr</strong> (~RM 140 est., billed in USD).',
    localPriceHint: '~RM 140/yr est., billed in USD via Razorpay',
    bannerCtaText: 'Get Started Now',
    primaryCtaText: 'WhatsApp Live MY Demo',
    waMessage: 'Hi CafeQR! I run a cafe/restaurant in Malaysia and want a demo of CafeQR POS.',
    taxLabel: 'Malaysia SST & Service Charge Support',
    taxDesc: 'Flexible 6% / 8% SST and 10% service charge billing templates printed cleanly on 58mm/80mm thermal receipts.',
    aggText: 'Zero-Commission Direct Pickup & Delivery',
    aggDesc: 'Build direct WhatsApp & web orders from regular neighborhood diners without aggregator cuts.',
    receiptHeader: 'BANGSAR ROASTERS & KOPI',
    receiptSub: 'Jalan Telawi • Kuala Lumpur',
    receiptItems: [
      { name: '2x Iced Kopi Susu Gula Melaka', price: 'RM 24.00' },
      { name: '1x Burnt Cheesecake Slice', price: 'RM 18.00' },
    ],
    receiptSubtotal: 'RM 42.00',
    receiptTax: 'RM 2.52 (SST 6%)',
    receiptTotal: 'RM 44.52',
    receiptPaid: 'PAID VIA DUITNOW QR / CARD',
    faqs: [
      { q: 'Can Malaysian cafes run CafeQR on existing Android phones and Bluetooth printers?', a: 'Yes! CafeQR runs on any Android phone, tablet, iPad, or Windows PC and prints immediately to 58mm/80mm ESC/POS printers.' },
      { q: 'What is the yearly price in Malaysia?', a: 'The complete global software license costs $32 USD/year with all features unlocked and zero per-order commissions.' },
    ],
  },
  {
    slug: 'pos-billing-software-saudi-arabia',
    country: 'SA',
    locality: 'Riyadh',
    regionName: 'Saudi Arabia',
    title: 'Cafe & Restaurant POS Saudi Arabia | CafeQR',
    description: 'Fast POS for Riyadh and Jeddah cafes and restaurants. 15% VAT receipts, kitchen KOT and 0% commission direct ordering at $32 USD/yr.',
    keywords: 'restaurant pos software saudi arabia, cafe pos riyadh, jeddah cafe billing software, 15 vat pos software ksa, hungerstation alternative',
    badge: 'KSA 15% VAT • Zero-Commission Store',
    h1: 'Cafe & Restaurant POS Software in Saudi Arabia ($32/yr)',
    subtitle: 'Built for fast-growing specialty coffee bars, juice shops, cloud kitchens, and restaurants in Riyadh, Jeddah, and Dammam. Full 15% VAT billing, station KOT tickets, and direct QR menus.',
    bannerText: '🇸🇦 <strong>KSA Hospitality:</strong> Launch fast POS billing, 15% VAT invoices & 0% direct ordering at <strong>$32 USD/yr</strong> (~SAR 120 est., billed in USD).',
    localPriceHint: '~SAR 120/yr est., billed in USD via Razorpay',
    bannerCtaText: 'Request Demo',
    primaryCtaText: 'WhatsApp Live KSA Demo',
    waMessage: 'Hi CafeQR! I run a cafe/restaurant in Saudi Arabia and want a demo of CafeQR POS.',
    taxLabel: 'KSA 15% VAT & Tax Receipt Formatting',
    taxDesc: 'Automatically computes 15% Saudi VAT across dine-in, takeaway, and direct delivery bills with company VAT ID printed clearly on receipts.',
    aggText: 'Reclaim Commissions From Delivery Aggregators',
    aggDesc: 'Offer loyal neighborhood patrons a direct QR menu link to skip high HungerStation and Jahez marketplace fees.',
    receiptHeader: 'AL-OLAYA SPECIALTY ROASTERS',
    receiptSub: 'VAT ID: 300918273600003 • Riyadh',
    receiptItems: [
      { name: '2x Spanish Latte', price: 'SAR 44.00' },
      { name: '1x Dates Caramel Cake', price: 'SAR 26.00' },
    ],
    receiptSubtotal: 'SAR 70.00',
    receiptTax: 'SAR 10.50 (KSA VAT 15%)',
    receiptTotal: 'SAR 80.50',
    receiptPaid: 'PAID VIA MADA / APPLE PAY',
    faqs: [
      { q: 'Does CafeQR calculate 15% VAT automatically for Saudi cafes?', a: 'Yes. Configure your 15% VAT rate and tax ID once in settings and every customer receipt prints accurate totals automatically.' },
      { q: 'Can international merchants in Saudi Arabia activate CafeQR immediately?', a: 'Yes! Activate your $32 USD/year global Software-Only license online and run it immediately on Android, iOS, or Windows with your thermal printers.' },
    ],
  },
];

function buildVsMainHtml(p) {
  return `
    <div class="grid-3">
      ${p.summaryCards.map((c) => `
      <div class="card">
        <h3>⚡ ${escHtml(c.title)}</h3>
        <p>${escHtml(c.desc)}</p>
      </div>`).join('')}
    </div>

    <h2 class="section-title">Side-by-Side Comparison Matrix</h2>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            ${p.headers.map((h, idx) => `<th${idx === 1 ? ' class="highlight"' : ''}>${escHtml(h)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${p.rows.map((row) => `
          <tr>
            ${row.map((cell, idx) => `<td${idx === 1 ? ' class="highlight check"' : ''}>${idx === 0 ? `<strong>${escHtml(cell)}</strong>` : escHtml(cell)}</td>`).join('')}
          </tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="pricing-box">
      <div class="badge">GLOBAL SOFTWARE LICENSE</div>
      <h2>Everything Unlocked — Zero Monthly Upsells</h2>
      <div class="price-val">$32 USD <span style="font-size: 1rem; color: var(--zinc-500); font-weight: 600;">/ year (or ₹2,499 in India)</span></div>
      <p style="color: var(--green-600); font-weight: 700; margin-bottom: 1.25rem;">✓ POS Billing • Kitchen KOT • Table QR Ordering • 0% Delivery Website Included</p>
      <a href="/#pricing" class="btn-secondary">Activate CafeQR Now &rarr;</a>
    </div>`;
}

function buildCountryMainHtml(c) {
  return `
    <div class="grid-2">
      <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:1rem;">
        <div>
          <h3>🧾 ${escHtml(c.taxLabel)}</h3>
          <p>${escHtml(c.taxDesc)}</p>
        </div>
        <div>
          <h3>🛵 ${escHtml(c.aggText)}</h3>
          <p>${escHtml(c.aggDesc)}</p>
        </div>
        <div>
          <h3>📶 100% Offline Billing &amp; Universal Printers</h3>
          <p>Runs on your existing Android tablets, iPads, or Windows PCs and prints over Bluetooth, USB, or LAN to any 58mm/80mm ESC/POS thermal printer.</p>
        </div>
      </div>

      <div>
        <div class="receipt-box">
          <div class="r-head">
            <strong style="font-size:0.98rem;">${escHtml(c.receiptHeader)}</strong><br>
            <span style="color:#64748B; font-size:0.78rem;">${escHtml(c.receiptSub)}</span>
          </div>
          ${c.receiptItems.map((it) => `
          <div class="r-row">
            <span>${escHtml(it.name)}</span>
            <strong>${escHtml(it.price)}</strong>
          </div>`).join('')}
          <div class="r-row" style="margin-top:0.6rem; color:#475569;">
            <span>Subtotal</span><span>${escHtml(c.receiptSubtotal)}</span>
          </div>
          <div class="r-row" style="color:#475569;">
            <span>Tax</span><span>${escHtml(c.receiptTax)}</span>
          </div>
          <div class="r-row r-total">
            <span>TOTAL PAID</span><span>${escHtml(c.receiptTotal)}</span>
          </div>
          <div class="r-badge">${escHtml(c.receiptPaid)}</div>
        </div>
      </div>
    </div>

    <div class="pricing-box">
      <div class="badge">SELF-SERVE GLOBAL LICENSE</div>
      <h2>Start in 10 Minutes on Your Own Hardware</h2>
      <div class="price-val">$32 USD <span style="font-size: 1rem; color: var(--zinc-500); font-weight: 600;">/ year Software-Only</span></div>
      ${c.localPriceHint ? `<p style="font-size: 0.88rem; color: var(--zinc-600); font-weight: 600; margin-bottom: 0.4rem;">(${escHtml(c.localPriceHint)})</p>` : ''}
      <p style="color: var(--green-600); font-weight: 700; margin-bottom: 1.25rem;">✓ Includes Free Remote Menu Setup + 0% Commission Ordering Store</p>
      <div class="cta-row">
        <a href="/#pricing" class="btn-secondary">Activate $32 USD License &rarr;</a>
        <a href="${waLink(`Hi CafeQR! I am in ${c.regionName} and want an international courier quote for a printer hardware bundle.`)}" target="_blank" rel="noopener noreferrer" class="btn-primary">📦 Request Courier Hardware Quote</a>
      </div>
    </div>`;
}

// ── 3. Free Interactive Conversion Micro-Tools ───────────────────────────────
function buildTools() {
  return [
    {
      slug: 'tools/aggregator-commission-calculator',
      title: 'Restaurant Delivery Commission Calculator | CafeQR',
      description: 'Calculate how much revenue your cafe or restaurant loses to Swiggy, Zomato, UberEats, DoorDash & Deliveroo monthly — see 0% direct ordering savings.',
      keywords: 'restaurant commission calculator, swiggy zomato commission loss calculator, ubereats delivery profit calculator, 0 commission delivery roi',
      badge: 'Free Interactive ROI Tool',
      h1: 'How Much Do Delivery Apps Cost Your Restaurant?',
      subtitle: 'Select your currency and enter your monthly aggregator delivery volume to calculate how much annual profit you keep by shifting repeat customers to 0%-commission direct ordering.',
      bannerText: 'Keep <strong>100% of direct order profits</strong> instead of losing 25%–35% to aggregators.',
      bannerCtaText: 'Launch Free Store',
      primaryCtaText: 'Launch My 0% Store Demo',
      waMessage: 'Hi CafeQR! I ran the Commission Savings Calculator and want to launch a 0% commission delivery website.',
      faqs: [
        { q: 'How accurate is the aggregator commission savings estimate?', a: 'Most marketplaces deduct 25% to 35% in commission, GST/VAT on commission, and ad boosts. CafeQR charges 0% per order, so even shifting 30%–50% of repeat regulars via QR inserts and table tents saves thousands every year.' },
        { q: 'Do I own customer phone numbers on CafeQR direct delivery?', a: 'Yes! Unlike marketplaces that hide buyer details, CafeQR gives you full customer order history so you can re-engage regulars on WhatsApp.' },
      ],
      mainSectionsHtml: `
        <div class="card" style="margin-bottom:2.5rem;">
          <div class="grid-2" style="margin-bottom:0; align-items:start;">
            <div style="display:grid; gap:1rem;">
              <label style="display:grid; gap:0.35rem; font-weight:700; font-size:0.9rem;">
                Currency
                <select id="calc-currency" style="padding:0.75rem; border:1px solid #CBD5E1; border-radius:10px; font-size:0.95rem; font-weight:600;">
                  <option value="INR|₹|450|2499|300">India (INR ₹)</option>
                  <option value="USD|$|28|32|250">United States (USD $)</option>
                  <option value="GBP|£|24|32|250">United Kingdom (GBP £)</option>
                  <option value="AED|AED |55|32|280">Dubai / UAE (AED)</option>
                  <option value="SGD|S$|25|32|260">Singapore (SGD S$)</option>
                  <option value="MYR|RM |32|32|280">Malaysia (MYR RM)</option>
                  <option value="EUR|€|26|32|250">Europe (EUR €)</option>
                </select>
              </label>
              <label style="display:grid; gap:0.35rem; font-weight:700; font-size:0.9rem;">
                Monthly Marketplace Delivery Orders
                <input id="calc-orders" type="number" min="10" max="50000" value="300" style="padding:0.75rem; border:1px solid #CBD5E1; border-radius:10px; font-size:0.95rem; font-weight:700;">
              </label>
              <label style="display:grid; gap:0.35rem; font-weight:700; font-size:0.9rem;">
                Average Order Value
                <input id="calc-aov" type="number" min="1" max="100000" value="450" style="padding:0.75rem; border:1px solid #CBD5E1; border-radius:10px; font-size:0.95rem; font-weight:700;">
              </label>
              <label style="display:grid; gap:0.35rem; font-weight:700; font-size:0.9rem;">
                Marketplace Commission Cut (%): <span id="calc-pct-lbl" style="color:#C2410C;">30%</span>
                <input id="calc-pct" type="range" min="15" max="40" value="30" style="accent-color:#F97316;">
              </label>
              <label style="display:grid; gap:0.35rem; font-weight:700; font-size:0.9rem;">
                Repeat Customers Shifted to Direct QR Store (%): <span id="calc-shift-lbl" style="color:#16A34A;">40%</span>
                <input id="calc-shift" type="range" min="10" max="100" value="40" style="accent-color:#16A34A;">
              </label>
            </div>

            <div style="background:#0F172A; color:#fff; border-radius:16px; padding:1.75rem; display:grid; gap:1.1rem;">
              <div style="font-size:0.8rem; font-weight:700; color:#FB923C; text-transform:uppercase; letter-spacing:0.05em;">Your Live Annual Profit Leak</div>
              <div>
                <div style="font-size:0.85rem; color:#CBD5E1;">Total Paid to Aggregators Every Year</div>
                <div id="out-total-fee" style="font-size:2.1rem; font-weight:900; color:#FCA5A5;">₹4,86,000</div>
              </div>
              <div style="border-top:1px solid #334155; padding-top:1rem;">
                <div style="font-size:0.85rem; color:#CBD5E1;">Annual Profit Saved with CafeQR Direct Store</div>
                <div id="out-saved" style="font-size:2.35rem; font-weight:900; color:#4ADE80;">₹1,94,400</div>
              </div>
              <div style="background:#1E293B; border-radius:10px; padding:0.85rem; font-size:0.85rem; color:#E2E8F0;">
                Monthly Direct Profit Recovered: <strong id="out-monthly" style="color:#fff;">₹16,200/mo</strong><br>
                CafeQR 1-Year License Cost: <strong id="out-cost" style="color:#FB923C;">₹2,499/yr</strong>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-top:0.25rem;">
                <a href="/#pricing" class="btn-header" style="flex:1; text-align:center; padding:0.85rem;">Stop Losing Margin &rarr;</a>
                <button id="copy-roi-btn" type="button" style="background:#334155; color:#fff; border:none; border-radius:8px; padding:0.85rem 1rem; font-weight:700; cursor:pointer;">Copy Summary</button>
              </div>
              <a id="wa-roi-link" href="https://wa.me/917012120844?text=Hi%20CafeQR!%20I%20ran%20the%20Commission%20Savings%20Calculator%20and%20want%20to%20launch%200%25%20direct%20ordering." target="_blank" rel="noopener noreferrer" style="display:block; text-align:center; background:#15803D; color:#fff; border-radius:8px; padding:0.78rem 1rem; font-weight:800; font-size:0.88rem; text-decoration:none;">Send This Savings Report to My WhatsApp &rarr;</a>
            </div>
          </div>
        </div>
        <script>
          (function () {
            const curEl = document.getElementById('calc-currency');
            const ordersEl = document.getElementById('calc-orders');
            const aovEl = document.getElementById('calc-aov');
            const pctEl = document.getElementById('calc-pct');
            const shiftEl = document.getElementById('calc-shift');
            const copyBtn = document.getElementById('copy-roi-btn');

            function fmt(num, code, sym) {
              const locale = code === 'INR' ? 'en-IN' : 'en-US';
              return sym + Math.round(num).toLocaleString(locale);
            }

            function recalc() {
              const [code, sym, , planPrice] = curEl.value.split('|');
              const orders = Math.max(0, Number(ordersEl.value) || 0);
              const aov = Math.max(0, Number(aovEl.value) || 0);
              const pct = Number(pctEl.value) || 30;
              const shift = Number(shiftEl.value) || 40;
              document.getElementById('calc-pct-lbl').textContent = pct + '%';
              document.getElementById('calc-shift-lbl').textContent = shift + '%';

              const annualFee = orders * aov * (pct / 100) * 12;
              const annualSaved = annualFee * (shift / 100);
              const monthlySaved = annualSaved / 12;

              document.getElementById('out-total-fee').textContent = fmt(annualFee, code, sym);
              document.getElementById('out-saved').textContent = fmt(annualSaved, code, sym);
              document.getElementById('out-monthly').textContent = fmt(monthlySaved, code, sym) + '/mo';
              document.getElementById('out-cost').textContent = code === 'INR' ? '₹2,499/yr' : '$' + planPrice + ' USD/yr';
              const waEl = document.getElementById('wa-roi-link');
              if (waEl) {
                const waText = 'Hi CafeQR! My Commission Calculator showed ' + fmt(annualFee, code, sym) + '/yr paid to apps — I can save ' + fmt(annualSaved, code, sym) + '/yr with 0% direct ordering. Please share a live demo!';
                waEl.href = 'https://wa.me/917012120844?text=' + encodeURIComponent(waText);
              }
            }

            curEl.addEventListener('change', () => {
              const [, , defAov, , defOrders] = curEl.value.split('|');
              aovEl.value = defAov;
              ordersEl.value = defOrders;
              recalc();
            });
            [ordersEl, aovEl, pctEl, shiftEl].forEach((el) => el.addEventListener('input', recalc));
            copyBtn.addEventListener('click', () => {
              const msg = 'CafeQR Savings Report: Marketplace loss ' + document.getElementById('out-total-fee').textContent + '/yr -> Recover ' + document.getElementById('out-saved').textContent + '/yr with 0% direct ordering (https://www.cafeqr.in/tools/aggregator-commission-calculator/)';
              if (navigator.clipboard) navigator.clipboard.writeText(msg);
              copyBtn.textContent = 'Copied!';
              setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 1600);
            });
            recalc();
          })();
        </script>`,
    },
  ];
}

function buildSchema({ name, slug, priceCurrency, price, description, isCountry, locality, countryCode }) {
  const canonicalUrl = `https://www.cafeqr.in/${slug}/`;
  const graph = [
    {
      '@type': 'SoftwareApplication',
      name,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Android, Windows, Web, iOS',
      offers: {
        '@type': 'Offer',
        price: String(price),
        priceCurrency,
        availability: 'https://schema.org/InStock',
        seller: { '@type': 'Organization', name: 'CafeQR LLP' },
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '5.0',
        reviewCount: '48',
        bestRating: '5',
      },
    },
    {
      '@type': 'Organization',
      name: 'CafeQR POS & ERP',
      legalName: 'CafeQR LLP',
      parentOrganization: { '@type': 'Organization', name: 'SharpINtell' },
      url: 'https://www.cafeqr.in/',
      logo: 'https://www.cafeqr.in/logo.png',
      sameAs: [
        'https://www.youtube.com/@Cafe_QR',
        'https://www.instagram.com/cafe_qr_/',
        'https://www.facebook.com/profile.php?id=61582602114493',
        'https://www.threads.com/@cafe_qr_',
        'https://www.linkedin.com/company/cafe-qr/',
      ],
    },
    {
      '@type': 'Product',
      name: `${name} — Global Software License`,
      image: 'https://www.cafeqr.in/software-license.png',
      description,
      sku: `CQR-${slug.replace(/[^a-z0-9]/gi, '-').toUpperCase()}`,
      brand: { '@type': 'Brand', name: 'CafeQR' },
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        price: String(price),
        priceCurrency,
        validFrom: '2026-01-01',
        priceValidUntil: '2027-12-31',
        itemCondition: 'https://schema.org/NewCondition',
        availability: 'https://schema.org/InStock',
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: priceCurrency },
          shippingDestination: [{ '@type': 'DefinedRegion', addressCountry: countryCode || 'US' }],
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'd' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'd' },
          },
        },
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: countryCode || 'US',
          returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
        },
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '5.0',
        reviewCount: '48',
        bestRating: '5',
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.cafeqr.in/' },
        { '@type': 'ListItem', position: 2, name, item: canonicalUrl },
      ],
    },
  ];

  if (isCountry) {
    graph.push({
      '@type': 'LocalBusiness',
      name: `CafeQR POS ${locality}`,
      telephone: '+917012120844',
      address: {
        '@type': 'PostalAddress',
        addressLocality: locality,
        addressCountry: countryCode,
      },
      priceRange: '$',
    });
  }

  return graph;
}

function syncSitemapAndLlms(entries) {
  const today = new Date().toISOString().split('T')[0];
  const sitemapPath = path.join(publicDir, 'sitemap.xml');
  let sitemap = fs.readFileSync(sitemapPath, 'utf-8');

  for (const e of entries) {
    const url = `https://www.cafeqr.in/${e.slug}/`;
    if (!sitemap.includes(url)) {
      const priority = e.priority || '0.85';
      sitemap = sitemap.replace(
        '</urlset>',
        `  <url>\n    <loc>${url}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>\n</urlset>`
      );
      console.log(`✓ Sitemap added: ${url}`);
    }
  }
  fs.writeFileSync(sitemapPath, sitemap, 'utf-8');

  const llmsPath = path.join(publicDir, 'llms.txt');
  let llms = fs.readFileSync(llmsPath, 'utf-8');
  if (!llms.includes('## 7. Global Expansion Hubs, Comparisons & Free Tools')) {
    llms += '\n---\n\n## 7. Global Expansion Hubs, Comparisons & Free Tools\n\n';
  }
  for (const e of entries) {
    const url = `https://www.cafeqr.in/${e.slug}/`;
    if (!llms.includes(url)) {
      llms += `- [${e.label}](${url}): ${e.description}\n`;
      console.log(`✓ llms.txt added: ${url}`);
    }
  }
  fs.writeFileSync(llmsPath, llms, 'utf-8');
}

function run() {
  const generatedEntries = [];

  for (const p of vsPages) {
    const html = renderPageShell({
      ...p,
      schemaGraph: buildSchema({
        name: p.h1,
        slug: p.slug,
        priceCurrency: 'USD',
        price: 32,
        description: p.description,
        isCountry: false,
      }),
      mainSectionsHtml: buildVsMainHtml(p),
    });
    const dir = path.join(publicDir, p.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
    console.log(`✓ Generated ${p.slug}/index.html (title=${p.title.length}, desc=${p.description.length})`);
    generatedEntries.push({ slug: p.slug, label: p.h1, description: p.description, priority: '0.90' });
  }

  for (const c of countryPages) {
    const html = renderPageShell({
      ...c,
      includeHreflang: true,
      schemaGraph: buildSchema({
        name: `CafeQR POS ${c.regionName}`,
        slug: c.slug,
        priceCurrency: 'USD',
        price: 32,
        description: c.description,
        isCountry: true,
        locality: c.locality,
        countryCode: c.country,
      }),
      mainSectionsHtml: buildCountryMainHtml(c),
    });
    const dir = path.join(publicDir, c.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
    console.log(`✓ Generated ${c.slug}/index.html (title=${c.title.length}, desc=${c.description.length})`);
    generatedEntries.push({ slug: c.slug, label: `${c.regionName} POS Software`, description: c.description, priority: '0.85' });
  }

  for (const t of buildTools()) {
    const html = renderPageShell({
      ...t,
      schemaGraph: buildSchema({
        name: t.h1,
        slug: t.slug,
        priceCurrency: 'USD',
        price: 0,
        description: t.description,
        isCountry: false,
      }),
    });
    const dir = path.join(publicDir, t.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf-8');
    console.log(`✓ Generated ${t.slug}/index.html (title=${t.title.length}, desc=${t.description.length})`);
    generatedEntries.push({ slug: t.slug, label: t.h1, description: t.description, priority: '0.90' });
  }

  generatedEntries.push({
    slug: 'tools/gst-vat-bill-generator',
    label: 'Free GST, VAT & Tax Invoice PDF Maker',
    description: 'Create and download free international standard GST, VAT & commercial tax invoice PDFs with logo upload, HSN codes & CGST/SGST splits.',
    priority: '0.90',
  });

  syncSitemapAndLlms(generatedEntries);
}

run();
