import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '..', 'public');

const SOCIAL_SAME_AS = [
  'https://www.youtube.com/@Cafe_QR',
  'https://www.instagram.com/cafe_qr_/',
  'https://www.facebook.com/profile.php?id=61582602114493',
  'https://www.threads.com/@cafe_qr_',
  'https://www.linkedin.com/company/cafe-qr/',
];

const ALL_FEATURES = [
  { slug: 'kot-kitchen-display-system', label: 'KOT & Kitchen Display (KDS)' },
  { slug: 'inventory-recipe-management', label: 'Inventory & Recipe ERP' },
  { slug: 'accounting-khata-expense-tracking', label: 'Accounting, Khata & Expenses' },
  { slug: 'qr-menu-direct-delivery', label: 'QR Menu & 0% Delivery' },
];

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const PAGES = [
  {
    slug: 'kot-kitchen-display-system',
    title: 'KOT Printing Software & Kitchen Display System | CafeQR',
    description: 'Restaurant KOT printing software & tablet KDS. Split kitchen, bar & bakery tickets cleanly — ₹499/yr (~$6/yr est) add-on.',
    eyebrow: 'Kitchen Order Ticket (KOT) & KDS',
    h1: 'Restaurant <span>KOT Printing Software</span> &amp; Kitchen Display System',
    lead: 'Route dine-in, takeaway, table QR, and direct online orders straight to kitchen, bar, tandoor, or bakery stations in under a second — using thermal printers or any Android tablet.',
    answerTitle: 'Quick Answer: What is CafeQR KOT & KDS Software?',
    answer: 'CafeQR KOT & KDS routes food and drink orders automatically from cashier counters, waiter phones, or customer table QR menus to dedicated kitchen thermal printers (58mm/80mm ESC/POS) or a digital Android tablet Kitchen Display System. Add the KOT module to the CafeQR Base Plan (₹2,499 Yr-1 / $32 USD/yr) for ₹499/yr (~$6/yr est. at checkout).',
    addonLabel: 'KOT & Multi-Station Routing Add-On',
    addonPriceInr: '₹499 / yr',
    addonPriceUsd: '~$6 / yr est.',
    addonNote: 'Requires CafeQR Core Base (₹2,499 Yr-1, ₹999/yr renewal · $32 USD/yr global). Estimated USD add-on rate applies at checkout; exact invoiced currency is shown before payment.',
    capabilities: [
      { h: 'Multi-Station KOT Splitting', p: 'Automatically send food items to the hot kitchen printer, coffee or shakes to the barista printer, wood-fired items to the pizza deck, and desserts to the pastry station — zero wasted paper or shouted tickets.' },
      { h: 'Digital Tablet KDS (Optional Paperless)', p: 'Mount any existing Android tablet inside the kitchen to view live incoming tickets with preparation timers, pending counts, item modifiers, and one-tap Ready/Served status updates.' },
      { h: 'Item-Level Modifiers & Prep Notes', p: 'Highlight special cooking instructions ("Less spicy", "No onion", "Oat milk", "Extra shot", "Jain preparation") in bold high-contrast text so chefs never miss allergy or customization notes.' },
      { h: 'Cancel, Modify & Reprint KOT Audit', p: 'When a guest cancels or adds a dish mid-meal, CafeQR prints a clear VOID / ADD-ON kitchen ticket referencing the exact table number and keeps an owner audit trail to prevent pilferage.' },
      { h: 'Unified QR, Counter & Delivery Queue', p: 'Whether an order originates from a waiter tablet, counter cashier, dine-in table QR scan, or your zero-commission delivery website, it enters the exact same sequenced kitchen queue.' },
      { h: 'Universal ESC/POS Hardware Freedom', p: 'Works with standard 58mm and 80mm LAN, WiFi, USB, and Bluetooth thermal printers from Epson, TVS, Shreyans, Hoin, Everycom, and Star Micronics — no locked proprietary kitchen boxes.' },
    ],
    steps: [
      { h: 'Assign Kitchen Stations', p: 'Create stations such as Hot Kitchen, Bar, Bakery, or Grill inside CafeQR and link each menu category once.' },
      { h: 'Connect Printer or Tablet', p: 'Pair any standard LAN/WiFi/Bluetooth ESC/POS printer for paper tickets or open the KDS view on an Android tablet.' },
      { h: 'Punch & Route Automatically', p: 'Every waiter, counter, QR, or direct delivery order splits automatically with order numbers, table labels, and modifiers.' },
    ],
    compareHeading: 'CafeQR KOT & KDS vs Legacy Kitchen Setups',
    compareRows: [
      ['Annual Cost (with Base POS)', '₹2,499 Base + ₹499 KOT (Yr 1)', '₹15,000–₹35,000+ / yr', 'Lost slips & hidden waste'],
      ['Multi-Station Split (Kitchen/Bar)', 'Included', 'Often paid per station', 'Manual runner trips'],
      ['Tablet KDS Support', 'Runs on any Android tablet', 'Proprietary KDS screens', 'Not available'],
      ['Works With Existing Printers', 'Yes (universal ESC/POS)', 'Vendor-locked hardware', 'N/A'],
      ['Table QR → Kitchen Auto-Route', 'Included in Base', 'Paid aggregator add-on', 'Manual re-entry'],
    ],
    faqs: [
      { q: 'What is a KOT printing software / kitchen order ticket machine?', a: 'A KOT (Kitchen Order Ticket) system sends itemized order slips from the billing counter, waiter phone, or QR menu directly to the kitchen printer or tablet screen — replacing handwritten paper pads and preventing missed or delayed dishes.' },
      { q: 'Can CafeQR split beverage orders to the bar and food orders to the kitchen?', a: 'Yes. Assign each category or item to a station printer (for example, Hot Kitchen, Bar, Tandoor, or Bakery). One single bill automatically prints separate station KOT tickets simultaneously.' },
      { q: 'How much does the CafeQR KOT software add-on cost?', a: 'The optional KOT module is ₹499/year (~$6/yr estimated at checkout in USD) on top of the CafeQR Core Base Plan (₹2,499 Year 1, ₹999/year renewal in India; $32 USD/yr globally).' },
      { q: 'Does it work with standard 58mm and 80mm thermal printers?', a: 'Yes. CafeQR supports universal ESC/POS printers across Bluetooth, USB, WiFi, and Ethernet/LAN including Hoin, Shreyans, TVS, Epson, Everycom, and Star Micronics.' },
      { q: 'Can I test the KOT workflow before buying?', a: 'Yes. There is no free trial, so you can explore the full live demo account at pos.cafeqr.in/demo and request a free 5-minute guided walkthrough and free menu setup on WhatsApp (+91 70121 20844).' },
    ],
    relatedLinks: [
      { href: '/pos-for-restaurants/', label: 'Restaurant POS Software' },
      { href: '/pos-for-cloud-kitchens/', label: 'Cloud Kitchen POS' },
      { href: '/pos-for-pizzerias/', label: 'Pizzeria POS' },
      { href: '/bluetooth-thermal-printer-billing/', label: 'Thermal Printer Billing Software' },
      { href: '/vs/petpooja/', label: 'CafeQR vs Petpooja' },
    ],
    keywords: 'restaurant kot software, kot software for restaurant, kitchen order ticket machine, kitchen order ticketing system, kot printing software, kitchen display system kds',
    priceInr: '2499',
  },
  {
    slug: 'inventory-recipe-management',
    title: 'Inventory & Recipe Management Software (ERP) | CafeQR',
    description: 'Cafe, restaurant & retail inventory ERP. Auto-deduct recipe ingredients, track expiry alerts & barcodes — ₹1,999/yr (~$24/yr est).',
    eyebrow: 'Inventory, Purchase & Stock ERP',
    h1: '<span>Inventory &amp; Recipe Management</span> Software for Food &amp; Retail',
    lead: 'Stop guessing where your coffee beans, cheese, cooking oil, or packaged stock disappeared. Auto-deduct raw ingredients on every bill, manage supplier purchases, and catch low-stock items early.',
    answerTitle: 'Quick Answer: What Does CafeQR Inventory ERP Do?',
    answer: 'CafeQR Inventory, Purchase & Stock ERP connects directly to your POS bills to automatically deduct raw recipe ingredients (grams, ml, pieces) for cafes, bakeries, and restaurants — or barcode SKU counts and decimal weights (kg/gm) for grocery and retail stores. Available as a ₹1,999/yr (~$24/yr est. at checkout) modular add-on, plus optional Barcode & Label Printing at ₹999/yr (~$12/yr est.).',
    addonLabel: 'Inventory, Purchase & Stock ERP Add-On',
    addonPriceInr: '₹1,999 / yr',
    addonPriceUsd: '~$24 / yr est.',
    addonNote: 'Optional Barcode Scanning & Label Printing add-on: ₹999/yr (~$12/yr est.). Requires CafeQR Core Base (₹2,499 Yr-1, ₹999/yr renewal · $32 USD/yr global).',
    capabilities: [
      { h: 'Recipe & Raw Ingredient Auto-Deduction', p: 'Map every menu item to exact ingredient quantities (for example, 18g espresso beans, 180ml milk, 10ml vanilla syrup). Every billed cup automatically lowers live raw stock.' },
      { h: 'Low-Stock & Reorder Level Alerts', p: 'Set minimum thresholds on fast-moving supplies and receive timely low-stock warnings before evening rush runs out of milk, buns, sauces, or takeaway boxes.' },
      { h: 'Expiry & Batch Tracking (Bakery / Grocery)', p: 'Monitor shelf life for cakes, dairy, snacks, and packaged goods so staff rotate older batches first and cut end-of-week spoilage losses.' },
      { h: 'Supplier Purchase Orders & Stock-In', p: 'Record vendor deliveries, unit purchase prices, tax rates, and supplier balances in seconds so real food-cost margins stay updated automatically.' },
      { h: 'Barcode Scanning & Variant SKUs (Retail)', p: 'Pair with the optional Barcode add-on (₹999/yr) to scan packaged goods, print custom shelf/item barcode labels, and track garment Size/Color variants or loose decimal kg/gm weights.' },
      { h: 'Wastage, Pilferage & Variance Audit', p: 'Log kitchen wastage, staff meals, and physical stock counts against system expectations to pinpoint unbilled consumption and protect net margins.' },
    ],
    steps: [
      { h: 'Import Items & Opening Stock', p: 'Send menu or catalog photos on WhatsApp for free initial setup, or upload SKUs with opening quantities and units.' },
      { h: 'Link Recipes or Barcodes', p: 'Connect dishes to raw ingredients (grams/ml/units) for kitchens, or map EAN/custom barcodes and size/color variants for retail.' },
      { h: 'Track Live Stock & Purchase Margins', p: 'Every counter, QR, and online sale updates stock in real time — ready for owner review on mobile or PC.' },
    ],
    compareHeading: 'CafeQR Inventory ERP vs Spreadsheets & Bloated ERPs',
    compareRows: [
      ['Inventory ERP Annual Add-On', '₹1,999/yr (~$24/yr est.)', '₹18,000–₹40,000+/yr suites', 'Free but manual & error-prone'],
      ['Recipe Ingredient Deduction', 'Automatic on every sale', 'Often separate tier', 'Not connected to POS'],
      ['Decimal Weight (kg/gm) + Barcode', 'Supported (Barcode ₹999/yr)', 'Complex setup fees', 'Manual formulas'],
      ['Expiry / Low-Stock Alerts', 'Built into dashboard', 'Usually included', 'Easy to miss'],
      ['Wastage & Purchase Cost Logs', 'Included', 'Extra reporting module', 'Disconnected files'],
    ],
    faqs: [
      { q: 'Does CafeQR automatically deduct raw ingredients when a coffee or dish sells?', a: 'Yes. With the Inventory, Purchase & Stock ERP add-on (₹1,999/yr, ~$24/yr est.), you define recipe quantities once and every counter, QR, or delivery order deducts ingredients like beans, milk, flour, or cheese automatically.' },
      { q: 'Can CafeQR handle grocery weights (kg/gm) and fashion size/color variants?', a: 'Yes. CafeQR supports decimal quantities for loose groceries, weight-based cake pricing, clothing size/color variants, and optional barcode scanning & label printing (₹999/yr, ~$12/yr est.).' },
      { q: 'How does inventory software stop stock leakage and pilferage?', a: 'By comparing theoretical ingredient usage (based on billed orders) against physical closing counts and wastage logs, owners immediately spot unbilled items, over-portioning, or missing vendor deliveries.' },
      { q: 'Is inventory ERP included in the ₹2,499 base plan?', a: 'No — to keep the base plan affordable for small counters that only need billing, QR menus, and direct delivery, Inventory, Purchase & Stock ERP is an optional modular add-on at ₹1,999/year (~$24/yr est. in USD).' },
      { q: 'Can I preview inventory features before purchasing?', a: 'Yes. Open the live demo account at pos.cafeqr.in/demo or message +91 70121 20844 on WhatsApp for a free 5-minute walkthrough tailored to your food or retail catalog.' },
    ],
    relatedLinks: [
      { href: '/pos-for-bakeries/', label: 'Bakery POS System' },
      { href: '/pos-for-grocery-supermarkets/', label: 'Grocery & Supermarket POS' },
      { href: '/pos-for-retail-stores/', label: 'Retail & Kirana POS' },
      { href: '/pos-for-boutiques/', label: 'Boutique & Apparel POS' },
      { href: '/vs/posist/', label: 'CafeQR vs Posist' },
    ],
    keywords: 'restaurant inventory management software, cafe inventory software, recipe ingredient deduction, barcode billing software, expiry alert pos, retail stock erp',
    priceInr: '2499',
  },
  {
    slug: 'accounting-khata-expense-tracking',
    title: 'POS Accounting, Khata Ledger & Expense Tracking | CafeQR',
    description: 'Simple accounting for coffee shops, cafes & retail. GST/VAT reports, expenses & Khata/Udhaar ledger tabs from ₹499/yr (~$6/yr est).',
    eyebrow: 'Accounting, Khata & Expenses',
    h1: 'Simple <span>Accounting, Khata Ledger</span> &amp; Expense Tracking for POS',
    lead: 'Know your real daily profit — not just register totals. Reconcile Cash vs UPI vs Card, log vendor & utility expenses, manage customer credit (Khata / Udhaar) with WhatsApp links, and export clean GST/VAT summaries.',
    answerTitle: 'Quick Answer: Best Simple Accounting Setup for Cafes & Shops?',
    answer: 'CafeQR combines everyday POS billing with real-time payment breakdowns (Cash, UPI, Card, Credit), daily expense tracking, GST/VAT tax summaries, and optional digital Khata/Udhaar customer credit tabs (₹499/yr, ~$6/yr est.) plus WhatsApp Bill & CRM (₹999/yr, ~$12/yr est.) — built specifically for coffee shops, restaurants, and retail owners instead of complex double-entry bookkeeping suites.',
    addonLabel: 'Credit Ledger (Khata / Udhaar) Add-On',
    addonPriceInr: '₹499 / yr',
    addonPriceUsd: '~$6 / yr est.',
    addonNote: 'Optional Customer CRM, Loyalty & WhatsApp Bill add-on: ₹999/yr (~$12/yr est.). Requires CafeQR Core Base (₹2,499 Yr-1, ₹999/yr renewal · $32 USD/yr global).',
    capabilities: [
      { h: 'Daily Cashbook & Shift Settlement', p: 'Close every shift in seconds with exact Cash drawer totals, UPI/QR settlements, Card EDC batch amounts, and customer credit tabs separated automatically — no manual Z-report math.' },
      { h: 'Digital Khata / Udhaar Credit Ledger', p: 'Replace torn paper credit notebooks with customer-wise running balances, partial settlement logs, credit limits, and instant WhatsApp balance reminder links (₹499/yr add-on).' },
      { h: 'Daily Expense & Petty Cash Tracking', p: 'Log milk/vegetable purchases, gas cylinders, staff advances, rent, and electricity bills right inside the owner dashboard to see genuine net profit margins — not just gross sales.' },
      { h: 'GST / VAT Tax Invoices & Reports', p: 'Generate compliant CGST/SGST/IGST invoices in India or 5%–20% VAT / Sales Tax summaries globally, exportable for your chartered accountant at month-end filing.' },
      { h: 'WhatsApp Digital Bills & Customer CRM', p: 'With the optional CRM & WhatsApp Bill module (₹999/yr), send crisp paperless bills directly to customer WhatsApp numbers, track repeat spend, and reward loyal regulars.' },
      { h: 'Live Owner Smartphone Dashboard', p: 'Monitor hourly revenue, top-selling items, outstanding credit dues, and daily cash balance from anywhere in the world on Android, iOS, or desktop browser.' },
    ],
    steps: [
      { h: 'Set Tax Slabs & Payment Modes', p: 'Configure GST, VAT, or Sales Tax once plus Cash, UPI QR, Card, and Credit payment buttons.' },
      { h: 'Bill & Log Expenses Daily', p: 'Every sale reconciles automatically by payment mode while staff record petty cash and vendor payouts in under 10 seconds.' },
      { h: 'Settle Khata & Export CA Reports', p: 'Collect pending credit balances via WhatsApp reminders and hand clean monthly sales and tax summaries to your accountant.' },
    ],
    compareHeading: 'CafeQR POS Accounting vs Generic Bookkeeping Apps',
    compareRows: [
      ['Built for Cafes & Restaurants', 'Yes (Tables, KOT, QR + Bills)', 'No (invoice forms only)', 'Paper notebooks'],
      ['Khata / Udhaar Credit Tabs', '₹499/yr (~$6/yr est.) add-on', 'Basic ledger only', 'Easily lost / disputed'],
      ['Daily Cash/UPI/Card Split', 'Automatic per shift', 'Manual journal entry', 'Error-prone nightly math'],
      ['WhatsApp Bills & Reminders', '₹999/yr (~$12/yr est.) add-on', 'Limited / paid tier', 'Manual typing'],
      ['GST / VAT Summary Export', 'Included in Base', 'Included', 'Extra CA data entry'],
    ],
    faqs: [
      { q: 'What is the best simple accounting software for a coffee shop or cafe?', a: 'Coffee shops and cafes need real-time Cash/UPI/Card settlement, expense tracking, ingredient cost visibility, and GST/VAT exports inside the POS itself. CafeQR delivers all four in one workspace starting at ₹2,499 Yr-1 ($32 USD/yr globally), with optional Khata credit tabs at ₹499/yr.' },
      { q: 'Does CafeQR replace my full statutory accounting software (like Tally or Zoho Books)?', a: 'CafeQR handles operational shop accounting — shift cashbooks, expenses, customer Khata/Udhaar ledgers, vendor payouts, and clean GST/VAT sales reports — making month-end handoff to Tally, Zoho Books, or your chartered accountant effortless.' },
      { q: 'Can I send payment reminders for pending customer credit (Udhaar)?', a: 'Yes. With the Credit Ledger (Udhaar) add-on (₹499/yr, ~$6/yr est.), track every customer balance, accept partial payments, and send polite WhatsApp balance reminders directly from the ledger.' },
      { q: 'Does it support international VAT and Sales Tax outside India?', a: 'Yes. CafeQR supports inclusive or exclusive tax rates including India GST (CGST/SGST/IGST), UAE 5% VAT, UK 20% VAT, Singapore 9% GST, Saudi 15% VAT, Malaysia SST, and US state sales tax.' },
      { q: 'Is there a free tool to preview GST/VAT invoices right now?', a: 'Yes — try our free GST & VAT PDF Invoice Generator at www.cafeqr.in/tools/gst-vat-bill-generator/ with logo upload, tax splits, and instant A4 or 80mm thermal PDF download.' },
    ],
    relatedLinks: [
      { href: '/vs/vyapar/', label: 'CafeQR vs Vyapar' },
      { href: '/tools/gst-vat-bill-generator/', label: 'Free GST/VAT PDF Invoice Maker' },
      { href: '/pos-for-cafes/', label: 'Cafe Billing Software' },
      { href: '/pos-for-retail-stores/', label: 'Retail & Kirana POS' },
      { href: '/features/inventory-recipe-management/', label: 'Inventory & Recipe ERP' },
    ],
    keywords: 'best accounting software for coffee shop, pos billing accounting software, khata udhaar credit ledger app, cafe expense tracking software, gst vat billing reports',
    priceInr: '2499',
  },
  {
    slug: 'qr-menu-direct-delivery',
    title: 'QR Menu Ordering & 0% Commission Delivery App | CafeQR',
    description: 'Table QR menu, QR code payment & 0% commission delivery website for cafes & restaurants. Included in Base ₹2,499/yr ($32/yr global).',
    eyebrow: 'QR Menu & Direct Delivery',
    h1: '<span>Digital QR Menu</span>, QR Payments &amp; 0% Commission Direct Delivery',
    lead: 'Turn every table scan and Instagram link into direct orders you own — with contactless table ordering, dynamic UPI QR payments on bills, a branded pickup/delivery storefront, and zero CafeQR order commissions.',
    answerTitle: 'Quick Answer: What Is Included With CafeQR QR Menu & Direct Delivery?',
    answer: 'Every CafeQR Core Base Plan (₹2,499 Year 1, ₹999/yr renewal in India; $32 USD/yr globally) includes a contactless table QR photo menu with self-ordering, dynamic UPI QR payment codes on bills, a branded direct takeaway & delivery website charging 0% CafeQR platform commission (standard payment gateway fees apply on online card/Razorpay payments), and a driver dispatch app.',
    addonLabel: 'Included Inside CafeQR Core Base Plan',
    addonPriceInr: '₹2,499 Yr-1',
    addonPriceUsd: '$32 USD / yr',
    addonNote: 'Renewal in India: ₹999/yr. Zero CafeQR per-order commission — standard gateway fees still apply on online card/Razorpay payments. No hidden setup fees.',
    capabilities: [
      { h: 'Contactless Table QR Photo Menu', p: 'Print unique QR stands per table so guests scan with their phone camera (zero app download needed) to browse HD photos, prices, Veg/Non-Veg/Eggless tags, and modifiers.' },
      { h: 'Instant Table Self-Ordering', p: 'Diners submit orders directly from their seat straight to your cashier and kitchen queue — cutting waiter rush delays and increasing average dessert and beverage add-on orders.' },
      { h: 'Dynamic QR Code Payments on Counter & Bill', p: 'Print order-exact dynamic UPI QR codes (GPay, PhonePe, Paytm, BHIM) on thermal receipts or show them on screen so customers pay the exact rupee instantly without typing amounts.' },
      { h: 'Branded 0%-Commission Delivery Website', p: 'Launch your own mobile-first ordering link for WhatsApp bio, Instagram, Google Maps, and flyers. Keep 100% of your customer phone numbers and pay 0% platform commission to CafeQR.' },
      { h: 'Direct Pickup, Takeaway & Delivery App', p: 'Manage local delivery orders with your own riders using the companion CafeQR Delivery Android app for live dispatch, customer address notes, and delivery status updates.' },
      { h: 'Save 25%–35% vs Aggregator Fees', p: 'Instead of paying ₹25,000–₹45,000/month in Swiggy, Zomato, UberEats, DoorDash, or Deliveroo commissions on repeat regulars, shift repeat orders directly to your own storefront.' },
    ],
    steps: [
      { h: 'Send Menu Photos on WhatsApp', p: 'Our team digitizes your menu with categories, variants, dietary tags, and pricing for free — zero spreadsheet headaches.' },
      { h: 'Place QR Stands & Share Your Store Link', p: 'Print table QR stickers for dine-in and paste your branded delivery URL into Google Maps, Instagram, and WhatsApp auto-replies.' },
      { h: 'Accept Orders & Keep Direct Revenue', p: 'Orders ring straight into your POS and kitchen with zero CafeQR order commissions and full repeat-customer ownership.' },
    ],
    compareHeading: 'Direct CafeQR Storefront vs Aggregators & QR Add-On Apps',
    compareRows: [
      ['Order Commission Charged', '0% CafeQR Commission*', '25%–35% per order', 'Per-order / monthly fees'],
      ['Customer Phone Ownership', '100% Yours', 'Locked by aggregator', 'Limited / restricted'],
      ['App Download Needed for Guests', 'No (instant browser scan)', 'Requires consumer app', 'Browser scan'],
      ['Table QR + Delivery Included', 'Yes (in ₹2,499 / $32 Base)', 'No dine-in POS included', 'Separate paid add-ons'],
      ['Dynamic UPI QR on Receipt', 'Built in', 'Not applicable', 'Often extra'],
    ],
    faqs: [
      { q: 'What is the best solution for QR code ordering and QR payments for cafes?', a: 'Choose a single platform that pairs contactless table QR menus, instant dine-in order routing, dynamic UPI/QR payment codes on thermal bills, and POS reconciliation in one plan. CafeQR includes all of these in the ₹2,499 Yr-1 ($32 USD/yr global) Base Plan.' },
      { q: 'What does 0% Order Commission actually mean?', a: 'CafeQR charges zero percentage cut on orders placed through your direct QR menu or delivery storefront. Only standard payment gateway charges apply if a customer pays online by card/Razorpay (direct UPI or cash on delivery has zero platform cut).' },
      { q: 'Do customers need to download an app to scan and order?', a: 'No. Customers simply scan the table QR code or tap your Instagram/WhatsApp link to open your mobile ordering menu instantly in Chrome or Safari.' },
      { q: 'Can I calculate how much my cafe loses to Swiggy, Zomato, or DoorDash?', a: 'Yes — run your own numbers in 10 seconds with our free multi-currency 0% Commission Calculator at www.cafeqr.in/tools/aggregator-commission-calculator/.' },
      { q: 'Does it include a rider app for local home delivery?', a: 'Yes. CafeQR provides the companion CafeQR Delivery app on Google Play for dispatching your own riders with order details and live status updates.' },
    ],
    relatedLinks: [
      { href: '/tools/aggregator-commission-calculator/', label: '0% Commission Savings Calculator' },
      { href: '/pos-for-cafes/', label: 'Cafe Billing Software' },
      { href: '/vs/dotpe/', label: 'CafeQR vs DotPe' },
      { href: '/vs/loyverse/', label: 'CafeQR vs Loyverse' },
      { href: '/pos-for-cloud-kitchens/', label: 'Cloud Kitchen POS' },
    ],
    keywords: 'qr menu ordering software, cafe qr menu, qr code payment for cafes, qr pos system, zero commission delivery website, swiggy zomato alternative',
    priceInr: '2499',
  },
];

const FOOTER_SOCIALS = `
      <div class="cqr-footer-socials" aria-label="CafeQR social media profiles">
        <a href="https://www.youtube.com/@Cafe_QR" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a>
        <a href="https://www.instagram.com/cafe_qr_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg></a>
        <a href="https://www.facebook.com/profile.php?id=61582602114493" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a>
        <a href="https://www.threads.com/@cafe_qr_" target="_blank" rel="noopener noreferrer" aria-label="Threads" title="Threads"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32l-1.757-1.18c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"/></svg></a>
        <a href="https://www.linkedin.com/company/cafe-qr/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></a>
      </div>`;

function buildPage(p) {
  const url = `https://www.cafeqr.in/features/${p.slug}/`;
  const h1Plain = p.h1.replace(/<[^>]+>/g, '');
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'CafeQR POS & ERP',
        legalName: 'CafeQR LLP',
        url: 'https://www.cafeqr.in/',
        logo: 'https://www.cafeqr.in/logo.png',
        telephone: '+91-7012120844',
        email: 'support@cafeqr.in',
        parentOrganization: { '@type': 'Organization', name: 'SharpINtell' },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Thrissur',
          addressRegion: 'Kerala',
          addressCountry: 'IN',
        },
        sameAs: SOCIAL_SAME_AS,
      },
      {
        '@type': 'SoftwareApplication',
        name: `CafeQR POS & ERP — ${p.eyebrow}`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Android, iOS, iPadOS, Windows, macOS, Web',
        url,
        description: p.description,
        offers: {
          '@type': 'Offer',
          price: p.priceInr,
          priceCurrency: 'INR',
          validFrom: '2026-01-01',
          availability: 'https://schema.org/InStock',
          seller: { '@type': 'Organization', name: 'CafeQR LLP' },
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy',
            applicableCountry: 'IN',
            returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
          },
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'INR' },
            shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
            deliveryTime: {
              '@type': 'ShippingDeliveryTime',
              handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
              transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
            },
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.cafeqr.in/' },
          { '@type': 'ListItem', position: 2, name: 'Features', item: 'https://www.cafeqr.in/#features' },
          { '@type': 'ListItem', position: 3, name: p.eyebrow, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: p.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  }, null, 2);

  const siblings = ALL_FEATURES.filter((x) => x.slug !== p.slug)
    .map((x) => `<a href="/features/${x.slug}/" class="chip">${escHtml(x.label)}</a>`)
    .join('\n          ');
  const related = p.relatedLinks
    .map((r) => `<a href="${r.href}" class="chip">${escHtml(r.label)}</a>`)
    .join('\n          ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>${escHtml(p.title)}</title>
  <meta name="description" content="${escHtml(p.description)}">
  <meta name="keywords" content="${escHtml(p.keywords)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM Context">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="CafeQR POS & ERP">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${escHtml(h1Plain)} | CafeQR">
  <meta property="og:description" content="${escHtml(p.description)}">
  <meta property="og:image" content="https://www.cafeqr.in/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escHtml(h1Plain)}">
  <meta name="twitter:description" content="${escHtml(p.description)}">
  <meta name="twitter:image" content="https://www.cafeqr.in/og-image.png">

  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="apple-touch-icon" href="/logo.png">

  <script type="application/ld+json">
  ${jsonLd}
  </script>

  <style>
    :root { --primary: #F97316; --cta: #EA580C; --aa: #C2410C; --ink: #0F172A; --muted: #475569; --border: #E2E8F0; --bg: #FAFAFA; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.65; }
    header.cqr-header {
      position: sticky; top: 0; z-index: 50;
      background: rgba(255,255,255,0.92); backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      padding: 0.85rem 1.5rem;
      display: flex; align-items: center; justify-content: space-between; gap: 1rem;
    }
    .cqr-brand { display: inline-flex; align-items: center; gap: 0.5rem; text-decoration: none; color: #0F172A; }
    .cqr-brand img { width: 36px; height: 36px; object-fit: contain; border-radius: 6px; }
    .cqr-brand-text { display: flex; flex-direction: column; line-height: 1; text-align: left; }
    .cqr-brand-text strong { font-size: 1.25rem; font-weight: 800; letter-spacing: -0.03em; color: #0F172A; }
    .cqr-brand-text span { font-size: 0.625rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.22em; color: #C2410C; margin-top: 2px; }
    .cqr-nav-right { display: flex; align-items: center; gap: 0.6rem; }
    .cqr-ghost { border: 1px solid var(--border); background: #fff; color: var(--ink); padding: 0.5rem 0.95rem; border-radius: 9999px; font-weight: 700; font-size: 0.82rem; text-decoration: none; }
    .cqr-cta { background: var(--cta); color: #fff; padding: 0.55rem 1.15rem; border-radius: 9999px; font-weight: 700; font-size: 0.82rem; text-decoration: none; white-space: nowrap; }
    .cqr-cta:hover { background: var(--primary); }
    @media (max-width: 520px) { .cqr-ghost { display: none; } }

    main { max-width: 1040px; margin: 0 auto; padding: 3rem 1.5rem 4rem; }
    .hero { text-align: center; margin-bottom: 2.5rem; }
    .badge { display: inline-block; background: #FFF7ED; color: var(--aa); border: 1px solid #FED7AA; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; padding: 0.3rem 0.85rem; border-radius: 9999px; margin-bottom: 1rem; }
    h1 { font-size: 2.55rem; font-weight: 900; line-height: 1.14; letter-spacing: -0.025em; margin-bottom: 1rem; color: var(--ink); text-wrap: balance; }
    h1 span { color: var(--primary); }
    .lead { font-size: 1.1rem; color: var(--muted); max-width: 740px; margin: 0 auto 1.75rem; }
    .btn-row { display: flex; flex-wrap: wrap; gap: 0.85rem; justify-content: center; }
    .btn-main { background: var(--cta); color: #fff; text-decoration: none; padding: 0.88rem 1.65rem; border-radius: 9999px; font-weight: 800; font-size: 0.95rem; }
    .btn-main:hover { background: var(--primary); }
    .btn-wa { background: #15803D; color: #fff; text-decoration: none; padding: 0.88rem 1.65rem; border-radius: 9999px; font-weight: 800; font-size: 0.95rem; }
    .btn-wa:hover { background: #16A34A; }

    .answer-box { background: #FFF7ED; border: 1px solid #FED7AA; border-left: 4px solid var(--primary); border-radius: 14px; padding: 1.25rem 1.4rem; margin: 0 auto 2.5rem; max-width: 860px; }
    .answer-box strong { display: block; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--aa); margin-bottom: 0.35rem; }
    .answer-box p { font-size: 0.96rem; color: #1E293B; }

    .section-title { font-size: 1.6rem; font-weight: 900; margin: 2.5rem 0 1.2rem; text-align: center; letter-spacing: -0.02em; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 1.15rem; }
    .card { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 1.45rem; }
    .card h3 { font-size: 1.05rem; font-weight: 800; margin-bottom: 0.45rem; color: var(--ink); }
    .card p { font-size: 0.9rem; color: var(--muted); }

    .steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin-top: 1rem; }
    .step { background: #fff; border: 1px solid var(--border); border-radius: 14px; padding: 1.25rem; }
    .step-num { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 9999px; background: #FFF7ED; border: 1px solid #FED7AA; color: var(--aa); font-size: 0.8rem; font-weight: 900; margin-bottom: 0.65rem; }
    .step h3 { font-size: 1rem; font-weight: 800; margin-bottom: 0.3rem; }
    .step p { font-size: 0.88rem; color: var(--muted); }

    .table-wrap { background: #fff; border: 1px solid var(--border); border-radius: 16px; overflow-x: auto; margin-top: 1rem; }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    th, td { padding: 0.95rem 1.05rem; border-bottom: 1px solid var(--border); font-size: 0.9rem; }
    th { background: #F1F5F9; font-weight: 800; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.04em; color: #334155; }
    td.hi { font-weight: 800; color: var(--aa); }

    .price-card { background: linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%); border: 2px solid var(--primary); border-radius: 18px; padding: 1.85rem; text-align: center; margin: 2.5rem 0; }
    .price-label { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--aa); }
    .price-val { font-size: 2.3rem; font-weight: 900; color: var(--ink); margin: 0.3rem 0; }
    .price-sub { font-size: 0.95rem; font-weight: 700; color: var(--aa); }
    .price-note { font-size: 0.82rem; color: var(--muted); max-width: 680px; margin: 0.6rem auto 1.25rem; }

    .faq details { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 1.05rem 1.2rem; margin-bottom: 0.75rem; }
    .faq summary { font-weight: 800; font-size: 0.96rem; cursor: pointer; color: var(--ink); }
    .faq details p { margin-top: 0.55rem; font-size: 0.9rem; color: var(--muted); }

    .cross-links { margin-top: 2.5rem; padding-top: 1.75rem; border-top: 1px solid var(--border); }
    .cross-label { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #64748B; margin-bottom: 0.55rem; }
    .chip-row { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 1.15rem; }
    .chip { background: #F1F5F9; color: #1E293B; text-decoration: none; padding: 0.36rem 0.8rem; border-radius: 9999px; font-size: 0.8rem; font-weight: 600; border: 1px solid var(--border); }
    .chip:hover { background: #FFF7ED; color: var(--aa); border-color: #FED7AA; }

    footer.cqr-footer { border-top: 1px solid var(--border); background: #fff; color: var(--muted); padding: 2.25rem 1.5rem; font-size: 0.82rem; }
    .cqr-footer-inner { max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; gap: 1rem; align-items: center; text-align: center; }
    .cqr-footer-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem 1.1rem; }
    .cqr-footer-links a { color: #334155; text-decoration: none; font-weight: 600; }
    .cqr-footer-links a:hover { color: var(--primary); }
    .cqr-footer-socials { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; }
    .cqr-footer-socials a { width: 32px; height: 32px; border-radius: 9999px; background: #F1F5F9; border: 1px solid var(--border); color: var(--muted); display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
    .cqr-footer-socials a:hover { color: var(--primary); background: #FFF7ED; border-color: #FED7AA; }
    .cqr-legal { color: #64748B; font-size: 0.78rem; margin: 0; }
    @media (max-width: 640px) { h1 { font-size: 1.9rem; } main { padding: 2.2rem 1.1rem 3rem; } }
  </style>
</head>
<body>
  <header class="cqr-header">
    <a href="https://www.cafeqr.in/" class="cqr-brand">
      <img src="/logo.png" alt="CafeQR POS & ERP Logo" width="36" height="36">
      <div class="cqr-brand-text"><strong>CafeQR</strong><span>POS &amp; ERP</span></div>
    </a>
    <div class="cqr-nav-right">
      <a href="/#pricing" class="cqr-ghost">Pricing</a>
      <a href="https://pos.cafeqr.in/demo" class="cqr-cta">Try Live Demo</a>
    </div>
  </header>

  <main>
    <section class="hero">
      <span class="badge">${escHtml(p.eyebrow)} &bull; 2027</span>
      <h1>${p.h1}</h1>
      <p class="lead">${escHtml(p.lead)}</p>
      <div class="btn-row">
        <a href="https://pos.cafeqr.in/demo" class="btn-main">Open Free Live Demo &rarr;</a>
        <a href="https://wa.me/917012120844?text=${encodeURIComponent(`Hi CafeQR! I want a live demo of ${p.eyebrow} and free menu setup.`)}" target="_blank" rel="noopener noreferrer" class="btn-wa">WhatsApp Free Setup</a>
      </div>
    </section>

    <section class="answer-box" aria-label="Direct Answer">
      <strong>${escHtml(p.answerTitle)}</strong>
      <p>${escHtml(p.answer)}</p>
    </section>

    <h2 class="section-title">Core Capabilities</h2>
    <section class="grid">
      ${p.capabilities.map((c) => `<article class="card"><h3>${escHtml(c.h)}</h3><p>${escHtml(c.p)}</p></article>`).join('\n      ')}
    </section>

    <h2 class="section-title">Go Live in 3 Simple Steps</h2>
    <section class="steps">
      ${p.steps.map((s, i) => `<div class="step"><span class="step-num">${i + 1}</span><h3>${escHtml(s.h)}</h3><p>${escHtml(s.p)}</p></div>`).join('\n      ')}
    </section>

    <h2 class="section-title">${escHtml(p.compareHeading)}</h2>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Capability</th><th>CafeQR POS &amp; ERP</th><th>Legacy Desktop POS</th><th>Manual / Disconnected</th></tr>
        </thead>
        <tbody>
          ${p.compareRows.map((r) => `<tr><td><strong>${escHtml(r[0])}</strong></td><td class="hi">${escHtml(r[1])}</td><td>${escHtml(r[2])}</td><td>${escHtml(r[3])}</td></tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>

    <section class="price-card">
      <div class="price-label">${escHtml(p.addonLabel)}</div>
      <div class="price-val">${escHtml(p.addonPriceInr)}</div>
      <div class="price-sub">Global: ${escHtml(p.addonPriceUsd)}</div>
      <p class="price-note">${escHtml(p.addonNote)}</p>
      <div class="btn-row">
        <a href="/#pricing" class="btn-main">See All Plans &amp; Hardware Kits &rarr;</a>
        <a href="https://pos.cafeqr.in/demo" class="cqr-ghost" style="padding:0.88rem 1.4rem;font-size:0.9rem;">Explore Demo Account</a>
      </div>
    </section>

    <h2 class="section-title">Frequently Asked Questions</h2>
    <section class="faq">
      ${p.faqs.map((f) => `<details><summary>${escHtml(f.q)}</summary><p>${escHtml(f.a)}</p></details>`).join('\n      ')}
    </section>

    <nav class="cross-links" aria-label="Explore more CafeQR modules and guides">
      <div class="cross-label">Other Core Platform Modules</div>
      <div class="chip-row">
          ${siblings}
      </div>
      <div class="cross-label">Related Guides &amp; Tools</div>
      <div class="chip-row">
          ${related}
      </div>
    </nav>
  </main>

  <footer class="cqr-footer">
    <div class="cqr-footer-inner">
      <div class="cqr-brand">
        <img src="/logo.png" alt="CafeQR POS & ERP Logo" width="36" height="36">
        <div class="cqr-brand-text"><strong>CafeQR</strong><span>POS &amp; ERP</span></div>
      </div>${FOOTER_SOCIALS}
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
</html>
`;
}

for (const p of PAGES) {
  const outDir = path.join(publicDir, 'features', p.slug);
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'index.html');
  fs.writeFileSync(outPath, buildPage(p), 'utf8');
  console.log(`✓ Generated features/${p.slug}/index.html (title=${p.title.length}, desc=${p.description.length})`);
}
console.log(`\n🎉 Generated ${PAGES.length} Feature Pillar Pages.`);
