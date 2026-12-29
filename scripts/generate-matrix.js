import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const publicDir = path.join(projectRoot, 'public');

// ── Niche Vertical Dataset (Customized Deeply per Sector) ────────────────────
const niches = [
  {
    slug: 'pos-for-tea-stalls-chai-cafes',
    name: 'Tea Stalls & Chai Cafes',
    badge: 'HIGH-SPEED CHAI & SNACK BILLING',
    title: 'Tea Shop Billing Machine & Chai POS Kit | CafeQR',
    metaTitle: 'Best Tea Shop Billing Machine & Chai Stall POS | CafeQR',
    metaDescription: 'Fast 2-second billing machine for tea shops & chai cafes with Bluetooth printer, dynamic UPI QR & 100% offline safeguard. Complete kit at ₹4,999.',
    keywords: 'tea shop billing machine, billing machine for tea shop, tea stall billing machine, chai cafe POS software, CafeQR tea stall',
    heroSubtitle: 'Tired of slow pen-and-paper billing or lost cash during morning tea rush? CafeQR gives you a complete 58mm Bluetooth printer + software kit for ₹4,999. Print a tea bill in just 2 seconds.',
    receiptHeader: 'ROYAL CHAI & SNACK POINT',
    receiptSub: 'Chai Counter • Token Station',
    receiptItems: [
      { name: '3x Cutting Masala Chai @ ₹20', price: '₹60.00' },
      { name: '2x Bun Maska @ ₹40', price: '₹80.00' },
      { name: '2x Hot Samosa @ ₹20', price: '₹40.00' }
    ],
    receiptSubtotal: '₹180.00',
    receiptTax: '₹0.00 (Inclusive)',
    receiptTotal: '₹180.00',
    receiptToken: 'TOKEN #042',
    receiptPaidVia: 'PAID VIA UPI (SCAN & PAY)',
    printerImg: '/printer-2inch.png',
    printerName: '58mm Portable Bluetooth Printer',
    printerBadge: 'Pocket Size • Battery Powered',
    painPoints: [
      { title: 'Morning Rush-Hour Queue Speed', desc: 'Serving 50 customers in 15 minutes? 2-tap fast checkout prints thermal receipts in 2 seconds so morning tea queues never stall.' },
      { title: 'Eliminate Loose Change & Cash Leakage', desc: 'A dynamic UPI QR code printed directly on every bill lets customers pay the exact ₹20 or ₹40 via GPay/PhonePe directly to your bank.' },
      { title: 'Zero Computer Training Needed', desc: 'Large, intuitive touch buttons with food pictures make it effortless for any counter helper to punch bills with zero training.' }
    ],
    comparison: [
      { feature: 'Counter Billing Speed', cafeqr: '2-Click Checkout (2 Seconds)', legacy: 'Slow Manual Pen & Calculator' },
      { feature: 'UPI Payment Collection', cafeqr: 'Dynamic QR on Bill (Exact Amount)', legacy: 'Static standee (Staff must verify phone)' },
      { feature: 'Complete Hardware Kit Cost', cafeqr: '₹4,999 (Bluetooth Printer Included)', legacy: '₹15,000+ proprietary handheld POS' },
      { feature: 'Offline Safeguard', cafeqr: '100% Offline (Works without SIM/Wi-Fi)', legacy: 'Freezes when network drops' }
    ],
    faqs: [
      { q: 'Can my tea stall staff use this without computer knowledge?', a: 'Yes! The CafeQR POS interface uses big, visual item buttons designed for mobile screens. Any staff member can learn to tap items and print bills in under 5 minutes.' },
      { q: 'How fast does a tea bill print on the Bluetooth printer?', a: 'Bills print in approximately 2 seconds over high-speed Bluetooth ESC/POS commands, keeping high-volume morning tea lines moving rapidly.' },
      { q: 'Does the UPI QR code on the bill prevent payment fraud?', a: 'Yes. The printed receipt generates a specific UPI QR code matching the exact bill total, eliminating manual amount entry mistakes and fake payment screenshot scams.' },
      { q: 'What is included in the ₹4,999 complete kit?', a: 'You receive a brand-new 58mm portable Bluetooth thermal printer with manufacturer warranty, a 1-year CafeQR POS Core license, free menu digitization, and WhatsApp support.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want CafeQR POS with Bluetooth printer for my Tea Stall / Chai Cafe.'
  },
  {
    slug: 'pos-for-cloud-kitchens',
    name: 'Cloud Kitchens & Delivery Brands',
    badge: 'ZERO-COMMISSION DIRECT DELIVERY',
    title: 'Cloud Kitchen POS & Free Delivery Store | CafeQR',
    metaTitle: 'Cloud Kitchen POS Software & Zero Commission Delivery | CafeQR',
    metaDescription: 'Stop bleeding 30% to Swiggy & Zomato. CafeQR gives cloud kitchens multi-brand KOT display, billing, and a free zero-commission online delivery site.',
    keywords: 'cloud kitchen POS software, dark kitchen billing system, zero commission food delivery software, multi brand kitchen POS, CafeQR cloud kitchen',
    heroSubtitle: 'Convert third-party aggregator diners into loyal direct customers. Accept zero-commission online orders through your own branded website, auto-route KOTs to kitchen stations, and keep 100% of your revenue.',
    receiptHeader: 'CLOUD KITCHEN DIRECT ORDER #302',
    receiptSub: 'The Biryani Co. • Online Delivery',
    receiptItems: [
      { name: '1x Hyderabadi Dum Biryani Combo', price: '₹299.00' },
      { name: '2x Garlic Naan with Butter', price: '₹70.00' },
      { name: '1x Gulab Jamun (Pack of 2)', price: '₹60.00' }
    ],
    receiptSubtotal: '₹429.00',
    receiptTax: '₹21.45 (GST 5%)',
    receiptTotal: '₹450.45',
    receiptToken: 'DIRECT WEB ORDER',
    receiptPaidVia: 'PREPAID ONLINE • 0% AGGREGATOR COMMISSION',
    printerImg: '/printer-3inch.png',
    printerName: '80mm High-Speed Auto-Cutter Printer',
    printerBadge: 'Multi-Brand Kitchen KOT Dispatch',
    painPoints: [
      { title: 'Stop 30% Aggregator Commission Bleed', desc: 'Every order through your free CafeQR delivery store goes straight to your bank account with zero platform cuts, saving ₹40,000+ monthly.' },
      { title: 'Manage Multiple Virtual Brands on 1 Screen', desc: 'Run 2, 3, or 5 virtual food concepts from a single kitchen space. Manage all incoming menus and tickets on one master tablet.' },
      { title: 'Direct WhatsApp Customer Retention', desc: 'Own your customer phone numbers and ordering history. Send automated weekend discount coupons directly to their WhatsApp.' }
    ],
    comparison: [
      { feature: 'Platform Commission Cut', cafeqr: '0% Commission (Keep 100% Revenue)', legacy: '25% – 33% (Swiggy / Zomato)' },
      { feature: 'Customer Data Ownership', cafeqr: '100% Direct Phone & Order Records', legacy: 'Masked customer phone numbers' },
      { feature: 'Multi-Brand Kitchen KOT', cafeqr: 'Single Tablet Centralized Hub', legacy: 'Cluttered desk with 4 separate tablets' },
      { feature: 'Software Pricing', cafeqr: '₹2,499/year (or ₹4,999 with printer)', legacy: '₹25,000+ high annual POS lock-ins' }
    ],
    faqs: [
      { q: 'How does the free online ordering website work?', a: 'CafeQR generates a branded mobile ordering website for your cloud kitchen with your logo, menu, and payment gateway. Diners order directly from you without paying Swiggy/Zomato commission cuts.' },
      { q: 'Can I manage 4 different virtual food brands on one POS?', a: 'Yes! You can host multiple distinct food concepts from a single dashboard, with orders neatly labeled and routed to their respective kitchen prep stations.' },
      { q: 'Can I print kitchen tickets (KOT) automatically when an order arrives?', a: 'Yes. Incoming delivery orders instantly trigger an automatic kitchen order ticket (KOT) on your thermal printer or kitchen tablet screen.' },
      { q: 'How do I market my direct website to customers?', a: 'Every delivery package can include a small flyer or printed bill sticker offering 10% off their next direct order via your CafeQR website, converting aggregator users into direct repeat buyers.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want CafeQR POS and free delivery store for my Cloud Kitchen.'
  },
  {
    slug: 'pos-for-ice-cream-dessert-parlors',
    name: 'Ice Cream & Dessert Parlors',
    badge: 'FAST SCOOP & TOPPING MODIFIER BILLING',
    title: 'Ice Cream Parlor & Dessert Cafe POS Software | CafeQR',
    metaTitle: 'Best POS Billing Software for Ice Cream & Dessert Parlors | CafeQR',
    metaDescription: 'Fast POS billing for ice cream parlors, waffle bars & dessert cafes. Scoop sizes, cone modifiers, extra toppings, and 2-second thermal receipt printing.',
    keywords: 'ice cream parlor billing software, dessert cafe POS, waffle shop billing machine, scoop modifier POS, CafeQR dessert',
    heroSubtitle: 'Handle weekend dessert rushes with ease. Configure flexible scoop sizes, toppings, and sauce modifiers in seconds. High-speed thermal printing keeps lines moving fast.',
    receiptHeader: 'BLISS GELATO & DESSERT LOUNGE',
    receiptSub: 'Scoop Counter • Table 02',
    receiptItems: [
      { name: '1x Dark Chocolate Gelato (Double Scoop)', price: '₹180.00' },
      { name: '  ↳ Modifier: Fresh Waffle Cone', price: '₹30.00' },
      { name: '  ↳ Modifier: Hot Fudge Drizzle', price: '₹30.00' },
      { name: '1x Red Velvet Waffle Sundae', price: '₹160.00' }
    ],
    receiptSubtotal: '₹400.00',
    receiptTax: '₹20.00 (GST 5%)',
    receiptTotal: '₹420.00',
    receiptToken: 'TOKEN #088 (SCOOP BAR)',
    receiptPaidVia: 'PAID VIA UPI • GPAY',
    printerImg: '/printer-2inch.png',
    printerName: '58mm Bluetooth Thermal Printer',
    printerBadge: 'Compact Counter Footprint',
    painPoints: [
      { title: '1-Tap Scoop & Topping Modifiers', desc: 'Easily punch single/double scoops, cone variations, waffle bowls, and syrup toppings in seconds without cashier confusion.' },
      { title: 'Tub & Flavor Inventory Depletion', desc: 'Track flavor tub stock in real time. Automatically know when high-demand Belgian chocolate or mango gelato runs low.' },
      { title: 'Dual Billing & Scoop Token Flow', desc: 'Print a customer receipt with UPI QR and a separate pickup token ticket for the scoop station to ensure zero customer handoff errors.' }
    ],
    comparison: [
      { feature: 'Flavor & Topping Modifiers', cafeqr: '1-Tap Touch Custom Modifiers', legacy: 'Tedious manual dropdowns / notes' },
      { feature: 'Sunday Rush Performance', cafeqr: '3-Second Checkout with Bluetooth Print', legacy: 'Slow loading software causes queues' },
      { feature: 'Hardware Bundle Price', cafeqr: '₹4,999 Complete (Printer Included)', legacy: '₹28,000+ proprietary POS terminals' },
      { feature: 'Offline Operation', cafeqr: '100% Offline Safeguard', legacy: 'Halts when customer Wi-Fi is busy' }
    ],
    faqs: [
      { q: 'Can I add custom cone types, scoops, and extra toppings easily?', a: 'Yes! CafeQR has a powerful modifier engine. When cashiers tap an ice cream item, a quick popup lets them select Single/Double scoop, Waffle Cone or Cup, and add toppings with one touch.' },
      { q: 'Can it print a separate token for the customer to collect at the scoop bar?', a: 'Yes. You can configure CafeQR to print a customer tax receipt and an automated pickup token number for clean queue organization.' },
      { q: 'What happens if our shop Wi-Fi disconnects during a Sunday rush?', a: 'CafeQR operates 100% offline. You can continue punching orders and printing Bluetooth receipts without interruption. All data syncs to the cloud when connection returns.' },
      { q: 'Does the ₹4,999 starter kit work on an Android tablet or phone?', a: 'Yes. CafeQR runs seamlessly on any Android tablet, smartphone, iPad, or Windows PC, connecting wirelessly to the included Bluetooth printer.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want CafeQR POS for my Ice Cream / Dessert Parlor.'
  },
  {
    slug: 'pos-for-pizzerias',
    name: 'Pizzerias & Italian Cafes',
    badge: 'CRUST & TOPPING KOT ROUTING',
    title: 'Pizzeria POS Software with Kitchen Display | CafeQR',
    metaTitle: 'Best Pizzeria & Pizza Restaurant POS Software | CafeQR',
    metaDescription: 'Specialized POS billing software for pizza shops and Italian cafes. Half-and-half toppings, crust options, oven KOT routing & direct delivery store.',
    keywords: 'pizza billing software, pizzeria POS system, pizza restaurant KOT software, pizza delivery website generator, CafeQR pizzeria',
    heroSubtitle: 'Built for the unique complexities of pizza crafting. Handle crust selections, half-and-half toppings, combos, and direct oven-station KOT routing without errors.',
    receiptHeader: 'ARTISAN PIZZERIA & CAFE',
    receiptSub: 'Table 06 • Oven Station KOT #104',
    receiptItems: [
      { name: '1x 12" Hand-Tossed Pizza', price: '₹420.00' },
      { name: '  ↳ [Half 1]: Margherita Classic', price: '₹0.00' },
      { name: '  ↳ [Half 2]: Peri-Peri Paneer & Peppers', price: '₹0.00' },
      { name: '  ↳ Crust: Stuffed Cheese Burst', price: '₹70.00' },
      { name: '1x Garlic Breadsticks with Dip', price: '₹130.00' },
      { name: '1x Peach Iced Tea', price: '₹90.00' }
    ],
    receiptSubtotal: '₹710.00',
    receiptTax: '₹35.50 (GST 5%)',
    receiptTotal: '₹745.50',
    receiptToken: 'TABLE 06 • KITCHEN TICKET #104',
    receiptPaidVia: 'PAID VIA CREDIT CARD • EDC',
    printerImg: '/printer-3inch.png',
    printerName: '80mm High-Speed Auto-Cutter Printer',
    printerBadge: 'Oven & Bar KOT Dispatch',
    painPoints: [
      { title: 'Half-and-Half & Crust Modifiers', desc: 'Easily split pizzas into two topping styles, add cheese burst or sourdough crusts, and manage combos without manual cashier workarounds.' },
      { title: 'Oven & Prep Station KOT Routing', desc: 'Orders automatically dispatch to the pizza prep table or oven screen with explicit customer instructions, preventing kitchen mistakes.' },
      { title: 'Direct Zero-Commission Pizza Delivery', desc: 'Launch your own branded pizza ordering store with custom delivery radii, keeping 100% of pizza margins away from aggregators.' }
    ],
    comparison: [
      { feature: 'Half-and-Half Customization', cafeqr: 'Built-in 1-Click Split Toppings', legacy: 'Complex cashier notes / errors' },
      { feature: 'Prep Station Kitchen Routing', cafeqr: 'Multi-Printer / Screen KOT Routing', legacy: 'Single loud receipt printer' },
      { feature: 'Delivery Website Included', cafeqr: 'Free Direct Store (0% Commission)', legacy: '₹15,000+ add-on module' },
      { feature: 'Hardware Freedom', cafeqr: 'Works on any tablet + Bluetooth printer', legacy: 'Locked proprietary hardware' }
    ],
    faqs: [
      { q: 'Can cashiers easily split pizzas into Half-and-Half toppings?', a: 'Yes! CafeQR supports flexible half-and-half modifiers. Cashiers can select two different topping halves and custom crust types with simple touchscreen taps.' },
      { q: 'Can pizza tickets route to the pizza oven and beverage bar separately?', a: 'Yes. CafeQR supports multi-station KOT routing. Food items print at the pizza kitchen station while mocktails and beverages print at the bar station.' },
      { q: 'Does CafeQR include an online website for customer pizza delivery?', a: 'Yes. Every CafeQR plan includes your own branded direct ordering website with delivery zone management and zero aggregator commission fees.' },
      { q: 'Can I connect thermal receipt printers with automatic paper cutters?', a: 'Yes. CafeQR supports both 58mm compact mobile printers and 80mm high-speed heavy-duty auto-cutters via Bluetooth, USB, or LAN.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want CafeQR POS for my Pizzeria.'
  },
  {
    slug: 'pos-for-retail-stores',
    name: 'Retail, Kirana & General Stores',
    badge: 'BARCODE BILLING & INVENTORY ERP',
    title: 'Retail Shop POS & Barcode Billing Software | CafeQR',
    metaTitle: 'Best Retail Shop POS & Barcode Billing Software | CafeQR',
    metaDescription: 'Fast barcode billing, GST stock alerts, khata ledger & wireless thermal receipts for retail stores and general merchants. Kit at ₹4,999.',
    keywords: 'retail billing software, kirana store POS app, barcode billing machine, general store GST software, shop billing system India, CafeQR retail',
    heroSubtitle: 'Stop losing hours to manual stock notebooks or bulky desktop billing setups. Run fast barcode checkout from any Android phone, tablet, or Windows PC with GST invoices, customer khata ledgers, and 2-second thermal receipts.',
    receiptHeader: 'LAXMI SUPER RETAIL & MART',
    receiptSub: 'Counter 01 • GSTIN: 29ABCDE1234F1Z5',
    receiptItems: [
      { name: '2x Classic Basmati Rice 5kg', price: '₹1,180.00' },
      { name: '3x Sunflower Cooking Oil 1L', price: '₹435.00' },
      { name: '1x Herbal Bath Soap (4-Pack)', price: '₹160.00' }
    ],
    receiptSubtotal: '₹1,690.48',
    receiptTax: '₹84.52 (CGST + SGST)',
    receiptTotal: '₹1,775.00',
    receiptToken: 'INV #RT-1084 • HSN INCLUDED',
    receiptPaidVia: 'PAID VIA UPI • KHATA & STOCK SYNCED',
    printerImg: '/printer-2inch.png',
    printerName: '58mm Portable Bluetooth Printer',
    printerBadge: 'Instant Barcode & UPI Receipts',
    showcaseDesc: 'Calibrated for rapid retail counter turnover, USB/Bluetooth barcode scanning, GST HSN tax slabs, and zero internet downtime.',
    showcaseBullets: [
      '✓ Instant USB, Bluetooth & phone camera barcode billing',
      '✓ Digital Customer Credit (Khata) + WhatsApp payment links',
      '✓ Low-stock alerts, supplier purchase logs & GST reports',
      '✓ Free branded online catalog for neighborhood pickup & delivery'
    ],
    comparisonHeading: 'Why Retail Shop Owners Upgrade to CafeQR',
    painPoints: [
      { title: 'Rapid Barcode & SKU Checkout', desc: 'Scan product barcodes using your phone camera or any USB/Bluetooth scanner to add items instantly with accurate MRP and discount pricing.' },
      { title: 'Customer Khata Ledger + Reminders', desc: 'Track regular customer credit (udhar) balances cleanly inside the POS and send instant WhatsApp payment reminders without paper registers.' },
      { title: 'GST Billing & Live Mobile Sync', desc: 'Generate GST-compliant tax bills with HSN breakdowns while tracking daily profits, cash drawer totals, and low stock live from your phone.' }
    ],
    comparison: [
      { feature: 'Counter & Barcode Speed', cafeqr: 'Instant Barcode Scan & 2s Print', legacy: 'Slow manual typing / calculator' },
      { feature: 'Customer Credit (Khata)', cafeqr: 'Built-in CRM & WhatsApp Reminders', legacy: 'Lost or messy paper notebooks' },
      { feature: 'Complete Hardware Bundle', cafeqr: '₹4,999 (Printer Included) or ₹2,499/yr App', legacy: '₹25,000+ bulky PC, UPS & software fees' },
      { feature: 'Offline Billing Safeguard', cafeqr: '100% Offline (Syncs automatically)', legacy: 'Stops working when internet drops' }
    ],
    faqs: [
      { q: 'Does CafeQR work with USB and Bluetooth barcode scanners for retail shops?', a: 'Yes! You can plug in any standard USB or wireless Bluetooth barcode scanner, or even scan product barcodes directly using your Android smartphone or tablet camera.' },
      { q: 'Can we manage customer credit (khata/udhar) and supplier expenses?', a: 'Yes. CafeQR includes a full Customer Credit Ledger, daily cash & UPI settlement tracking, expense logs, and WhatsApp payment reminders in one app.' },
      { q: 'Does it work on both Android phones/tablets and Windows billing PCs?', a: 'Yes! CafeQR runs smoothly on Android, Windows, iOS, and Web browsers simultaneously with live cloud inventory sync across your counters.' },
      { q: 'What does the ₹4,999 Retail Starter Kit include?', a: 'You get a brand-new 58mm portable Bluetooth thermal printer with warranty, a full 1-year CafeQR POS Core license, GST tax setup, and onboarding support.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want CafeQR POS for my Retail / General Store.'
  },
  {
    slug: 'pos-for-grocery-supermarkets',
    name: 'Grocery Stores & Supermarkets',
    badge: 'MRP, WEIGHT PRICING & BARCODE POS',
    title: 'Grocery & Supermarket POS Billing Software | CafeQR',
    metaTitle: 'Best Grocery Store & Supermarket POS Billing System | CafeQR',
    metaDescription: 'Speed up supermarket queues with rapid barcode scan, weight pricing, MRP & GST invoicing, expiry stock alerts & zero-commission home delivery.',
    keywords: 'grocery store POS software, supermarket billing software India, mini mart billing system, kirana barcode POS, CafeQR supermarket',
    heroSubtitle: 'Built for busy grocery stores, organic marts, dry fruit shops, and mini-supermarkets. Bill packaged barcode items alongside loose weight produce, track expiry & low-stock alerts, and launch 0%-commission local delivery.',
    receiptHeader: 'GREEN VALLEY SUPERMARKET',
    receiptSub: 'Lane 01 • Fast Barcode Checkout',
    receiptItems: [
      { name: '1.500 kg Fresh Tomatoes @ ₹40/kg', price: '₹60.00' },
      { name: '2x Whole Wheat Chakki Atta 10kg', price: '₹840.00' },
      { name: '2x Cold Pressed Coconut Oil 500ml', price: '₹390.00' }
    ],
    receiptSubtotal: '₹1,228.57',
    receiptTax: '₹61.43 (CGST 2.5% + SGST 2.5%)',
    receiptTotal: '₹1,290.00',
    receiptToken: 'BILL #SM-4921 • 5 ITEMS',
    receiptPaidVia: 'PAID VIA UPI QR • STOCK DEDUCTED',
    printerImg: '/printer-3inch.png',
    printerName: '80mm High-Speed Auto-Cutter Printer',
    printerBadge: 'Built for Fast Supermarket Lanes',
    showcaseDesc: 'Engineered for thousands of packaged SKUs plus loose weight billing (kg/gm), expiry alerts, MRP discounts, and neighborhood delivery.',
    showcaseBullets: [
      '✓ Bill packaged barcode items + loose weight grains/produce on 1 screen',
      '✓ Real-time inventory, low-stock & expiry date alerts',
      '✓ Branded 0%-commission local grocery ordering website included',
      '✓ 100% offline billing mode keeps checkout lanes moving nonstop'
    ],
    comparisonHeading: 'Why Grocery & Supermarket Owners Switch to CafeQR',
    painPoints: [
      { title: 'Packaged Barcodes + Loose Weight Items', desc: 'Handle both barcode-scanned FMCG packs and custom decimal weight quantities (0.250 kg, 1.500 kg) on a single fast billing screen.' },
      { title: 'Low-Stock & Expiry Alerts', desc: 'Monitor top-selling staples and dry fruits cleanly with instant low-stock notifications and supplier purchase logs before shelves run empty.' },
      { title: 'Zero-Commission Home Delivery App', desc: 'Give neighborhood families your own branded online grocery ordering link with UPI/COD settlement — zero aggregator commissions.' }
    ],
    comparison: [
      { feature: 'SKU & Loose Weight Support', cafeqr: 'Barcodes + Decimal kg/gm Billing', legacy: 'Separate manual weighing slips' },
      { feature: 'Direct Home Delivery Website', cafeqr: 'Included Free (0% Commission)', legacy: 'Costs extra or loses 25%+ to apps' },
      { feature: 'Pricing & Multi-Counter Sync', cafeqr: '₹2,499/yr App or ₹4,999 Starter Kit', legacy: '₹35,000+ complex ERP renewals' },
      { feature: 'Network Failure Safeguard', cafeqr: 'Full Offline Checkout + Auto-Sync', legacy: 'Checkout lanes stall offline' }
    ],
    faqs: [
      { q: 'Can CafeQR bill loose items sold by weight like fruits, vegetables, and dry fruits?', a: 'Yes! Cashiers can select or weigh items in exact decimals (such as 0.25 kg or 1.5 kg) right alongside barcode-scanned packaged goods in the same bill.' },
      { q: 'Can our supermarket run multiple billing counters simultaneously?', a: 'Yes. You can connect multiple Windows PCs, Android tablets, or touchscreen counters to one centralized inventory and owner reporting dashboard.' },
      { q: 'Does CafeQR give us our own online grocery delivery website?', a: 'Yes! CafeQR includes a free direct online storefront where local customers can browse stock and place pickup or home delivery orders at zero commission.' },
      { q: 'What printers work for supermarket bills?', a: 'CafeQR supports standard 80mm (3-inch) auto-cutter desktop printers and 58mm Bluetooth thermal printers via USB, LAN, or Bluetooth.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want CafeQR POS for my Grocery Store / Supermarket.'
  },
  {
    slug: 'pos-for-boutiques',
    name: 'Fashion, Apparel & Boutique Stores',
    badge: 'SIZE / COLOR VARIANTS & CRM LOYALTY',
    title: 'Apparel, Boutique & Fashion Retail POS | CafeQR',
    metaTitle: 'Best Fashion Boutique & Apparel Store POS Billing | CafeQR',
    metaDescription: 'Manage garment size, color variants, barcode tags, exchanges, GST billing & customer loyalty for fashion boutiques and footwear shops.',
    keywords: 'fashion boutique POS software, apparel billing software, clothing store POS India, garment retail billing, footwear shop POS, CafeQR boutique',
    heroSubtitle: 'Track every garment, saree, footwear pair, or accessory cleanly across sizes (S/M/L/XL) and colors. Print crisp GST bills, manage customer profiles, handle smooth exchanges, and share your catalog on WhatsApp.',
    receiptHeader: 'AURA STUDIO & APPAREL',
    receiptSub: 'Flagship Store • GST Tax Invoice',
    receiptItems: [
      { name: '1x Linen Mandarin Shirt (Size L · Olive)', price: '₹1,499.00' },
      { name: '1x Handloom Kurta Set (Size M)', price: '₹2,299.00' },
      { name: '1x Leather Crossbody Tote', price: '₹1,199.00' }
    ],
    receiptSubtotal: '₹4,461.61',
    receiptTax: '₹535.39 (Apparel GST Split)',
    receiptTotal: '₹4,997.00',
    receiptToken: 'INV #AP-772 • 7-DAY EXCHANGE POLICY',
    receiptPaidVia: 'PAID VIA CARD / UPI • CRM UPDATED',
    printerImg: '/printer-2inch.png',
    printerName: '58mm Portable Bluetooth Thermal Printer',
    printerBadge: 'Sleek Boutique Counter Footprint',
    showcaseDesc: 'Tailored for apparel boutiques, footwear stores, and lifestyle retail needing clean size/color variants, CRM loyalty, and GST billing.',
    showcaseBullets: [
      '✓ Track size (S/M/L/XL/38–44) & color variants cleanly per item',
      '✓ Save shopper phone numbers & purchase history automatically',
      '✓ Generate clean GST invoices with itemized tax rates',
      '✓ Share a branded online lookbook store for direct WhatsApp orders'
    ],
    comparisonHeading: 'Why Fashion & Boutique Owners Upgrade to CafeQR',
    painPoints: [
      { title: 'Clean Size & Color Variant Stock', desc: 'Avoid creating messy duplicate products. Organize every shirt, dress, or shoe under one parent style with exact S/M/L/XL and color counts.' },
      { title: 'Built-In VIP Customer CRM', desc: 'Capture customer preferences and purchase history during billing to invite repeat shoppers back during festive drops and seasonal sales.' },
      { title: 'Modern Minimal Counter Setup', desc: 'Replace clunky desktop towers with a sleek tablet or laptop paired wirelessly via Bluetooth printer so your boutique counter stays clutter-free.' }
    ],
    comparison: [
      { feature: 'Size & Color Variant Tracking', cafeqr: 'Native Multi-Variant Matrix', legacy: 'Separate confusing SKU lists' },
      { feature: 'Customer History & WhatsApp Sync', cafeqr: 'Integrated Buyer CRM & Digital Store', legacy: 'Paper bills with zero buyer data' },
      { feature: 'Counter Aesthetics & Space', cafeqr: 'Sleek Tablet + Wireless Bluetooth Printer', legacy: 'Bulky tangled desktop CPU cables' },
      { feature: 'Annual Software & Hardware Cost', cafeqr: '₹2,499/yr App or ₹4,999 Starter Kit', legacy: '₹30,000+ boutique software lock-ins' }
    ],
    faqs: [
      { q: 'Can CafeQR manage garment sizes, colors, and seasonal pricing variants?', a: 'Yes! CafeQR supports multi-variant item structures cleanly so you can select Size (XS–XXL) or footwear numbers alongside color/price at checkout while updating stock automatically.' },
      { q: 'Can we share a digital shopping catalog link with Instagram & WhatsApp buyers?', a: 'Yes. Every CafeQR subscription generates a clean branded online store website where boutique shoppers can browse collections and pay directly with 0% commission.' },
      { q: 'Does CafeQR support different GST slabs for apparel under and above threshold limits?', a: 'Yes, you can assign custom 5% or 12% GST tax rules cleanly at category or product level.' },
      { q: 'Can multi-branch clothing boutiques monitor all showrooms together?', a: 'Yes! Owners get a centralized multi-branch dashboard to inspect stock transfers, daily revenue, and top-performing collections across every outlet live.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want CafeQR POS for my Fashion Boutique / Apparel Store.'
  }
];

// ── Regional City Hub Dataset (Customized Deeply per Metro City) ─────────────
const cities = [
  {
    slug: 'pos-billing-software-calicut',
    name: 'Calicut (Kozhikode)',
    state: 'Kerala',
    country: 'IN',
    locality: 'Calicut',
    regionName: 'Kerala',
    badge: 'MALABAR FOOD CAPITAL',
    title: '#1 Restaurant & Cafe POS Software in Calicut | CafeQR',
    metaTitle: 'Fast Restaurant & Cafe POS Billing Software in Calicut | CafeQR',
    metaDescription: 'Top POS billing machine & Bluetooth printer for Calicut cafes, Malabar bakeries & tea counters. Kerala GST compliant, 100% offline billing safeguard.',
    keywords: 'restaurant billing software Calicut, cafe POS Kozhikode, bakery billing software Calicut, thermal printer billing Malabar, CafeQR Calicut',
    heroSubtitle: 'Designed for Calicut\'s high-traffic cafes, Malabar bakeries, and beach restaurants. Instant 3-second counter checkouts, Malayalam WhatsApp onboarding, and 100% offline billing safeguard.',
    neighborhoods: 'Beach Road, Mavoor Road, SM Street, Thondayad, Hilite Mall corridor, Nadakkavu, and Palayam',
    specialties: 'Malabar dum biryani, Sulaimani tea counters, fresh bakery goods, and late-night seaside cafes',
    localAdvantage: 'Direct WhatsApp onboarding in Malayalam, pre-configured 58mm/80mm Bluetooth printers, and built-in KOT routing for busy kitchen stations.',
    receiptHeader: 'CALICUT MALABAR BISTRO',
    receiptSub: 'Beach Road • Kozhikode',
    receiptItems: [
      { name: '2x Special Malabar Dum Biryani', price: '₹440.00' },
      { name: '2x Sulaimani Tea with Mint', price: '₹40.00' },
      { name: '1x Kozhikodan Halwa Plate', price: '₹90.00' }
    ],
    receiptSubtotal: '₹570.00',
    receiptTax: '₹28.50 (Kerala GST 5%)',
    receiptTotal: '₹598.50',
    receiptToken: 'TABLE 04 • BILL #1084',
    receiptPaidVia: 'PAID VIA UPI • GPAY',
    faqs: [
      { q: 'Can I get Malayalam support and onboarding for my staff in Calicut?', a: 'Yes! Our customer success team provides full onboarding, menu setup, and ongoing support via WhatsApp and phone in Malayalam and English.' },
      { q: 'Is CafeQR fully compliant with Kerala GST tax invoicing?', a: 'Yes. CafeQR automatically calculates CGST and SGST (5%), prints your GSTIN on bills, and exports monthly GSTR-1 ready Excel spreadsheets.' },
      { q: 'Does CafeQR work if internet broadband drops in Calicut?', a: 'Yes. CafeQR features a 100% offline billing engine. Your counter keeps billing and printing tickets offline, automatically syncing once connection restores.' },
      { q: 'How quickly can I get the ₹4,999 printer kit delivered in Kozhikode?', a: 'Hardware starter kits dispatch via express courier and typically reach Calicut within 24 to 48 hours, pre-configured for instant plug-and-play.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want to get started with CafeQR POS for my restaurant in Calicut.'
  },
  {
    slug: 'pos-billing-software-mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    country: 'IN',
    locality: 'Mumbai',
    regionName: 'Maharashtra',
    badge: 'INDIA\'S FOOD & CAFE CAPITAL',
    title: 'Cafe & Restaurant POS Software in Mumbai | CafeQR',
    metaTitle: 'Best Cafe & Restaurant POS Billing Software in Mumbai | CafeQR',
    metaDescription: 'Fast 3-second POS billing, Bluetooth thermal printing & free zero-commission delivery website for Bandra, Andheri & South Mumbai cafes and QSRs.',
    keywords: 'restaurant billing software Mumbai, cafe POS Bandra, bakery billing software Andheri, POS machine South Mumbai, CafeQR Mumbai',
    heroSubtitle: 'Built for Mumbai\'s fast-paced cafes, rooftop bistros, Irani bakeries, and high-volume QSRs. Slash billing times, print dynamic UPI QR codes on bills, and stop paying ₹25,000/year to legacy POS vendors.',
    neighborhoods: 'Bandra, Andheri West, Lower Parel, Colaba, Dadar, Powai, Juhu, and Thane',
    specialties: 'Specialty coffee shops, artisan bakeries, seaside QSRs, and high-density cloud kitchens',
    localAdvantage: 'Maharashtra GST compliance, 100% offline safeguard during Wi-Fi outages, and direct WhatsApp customer ordering eliminating 30% Swiggy/Zomato commission bleed.',
    receiptHeader: 'BANDRA CAFE & ROASTERY',
    receiptSub: 'Pali Hill • Bandra West',
    receiptItems: [
      { name: '2x Oat Milk Flat White', price: '₹480.00' },
      { name: '1x Truffle Mushroom Sourdough', price: '₹340.00' },
      { name: '1x Blueberry Cheesecake Slice', price: '₹220.00' }
    ],
    receiptSubtotal: '₹1,040.00',
    receiptTax: '₹52.00 (GST 5%)',
    receiptTotal: '₹1,092.00',
    receiptToken: 'TABLE 12 • MUMBAI POS V2',
    receiptPaidVia: 'PAID VIA APPLE PAY / CARD',
    faqs: [
      { q: 'Why are Mumbai cafes switching from Petpooja to CafeQR?', a: 'Mumbai restaurateurs save up to ₹20,000 annually. CafeQR offers complete hardware freedom, zero per-transaction commissions, and an all-inclusive ₹4,999 starter kit without renewal traps.' },
      { q: 'Can CafeQR handle high-traffic rush hours in Bandra and Lower Parel?', a: 'Yes. With our sub-3-second counter billing and instant Bluetooth printing, cashiers clear customer lines with zero system lag or freeze.' },
      { q: 'Does CafeQR support Maharashtra GST reporting?', a: 'Yes. All invoices generate compliant B2B/B2C GST numbers with one-click export for CA audit and monthly filing.' },
      { q: 'Can I launch my own direct delivery store to combat Swiggy/Zomato in Mumbai?', a: 'Yes! CafeQR includes your own zero-commission online delivery website, allowing Mumbai food outlets to save thousands in aggregator cuts.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want to get started with CafeQR POS for my restaurant in Mumbai.'
  },
  {
    slug: 'pos-billing-software-chennai',
    name: 'Chennai',
    state: 'Tamil Nadu',
    country: 'IN',
    locality: 'Chennai',
    regionName: 'Tamil Nadu',
    badge: 'SOUTH INDIA QSR & CAFE HUB',
    title: 'Cafe & Restaurant POS Software in Chennai | CafeQR',
    metaTitle: 'Best Cafe & Restaurant POS Billing Software in Chennai | CafeQR',
    metaDescription: 'Modern POS billing & Bluetooth printer kit for Chennai cafes, tiffin centers & bakeries across Anna Nagar and OMR. UPI QR billing & KOT routing.',
    keywords: 'restaurant billing software Chennai, cafe POS Anna Nagar, bakery billing T Nagar, thermal printer billing Chennai, CafeQR Chennai',
    heroSubtitle: 'Tailored for Chennai\'s bustling filter coffee stalls, vegetarian tiffin centers, modern cafes, and OMR cloud kitchens. Fast 2-click counter sales, kitchen token display, and seamless GST invoicing.',
    neighborhoods: 'Anna Nagar, T. Nagar, OMR, Adyar, Velachery, Nungambakkam, and Kilpauk',
    specialties: 'Filter coffee & tea bars, quick tiffin breakfast counters, multi-branch bakeries, and cloud kitchens',
    localAdvantage: 'Instant thermal printing via Bluetooth, customer queue token management, and Tamil Nadu GST compliant reporting.',
    receiptHeader: 'CHENNAI TIFFIN & COFFEE BAR',
    receiptSub: 'Anna Nagar • Chennai',
    receiptItems: [
      { name: '3x Degree Filter Coffee', price: '₹90.00' },
      { name: '2x Ghee Podi Roast Dosa', price: '₹180.00' },
      { name: '2x Medu Vada with Sambar', price: '₹80.00' }
    ],
    receiptSubtotal: '₹350.00',
    receiptTax: '₹17.50 (Tamil Nadu GST 5%)',
    receiptTotal: '₹367.50',
    receiptToken: 'TOKEN #055 (COUNTER QUEUE)',
    receiptPaidVia: 'PAID VIA UPI • PHONEPE',
    faqs: [
      { q: 'Can CafeQR manage fast morning token queues for Chennai tiffin centers?', a: 'Yes! CafeQR prints high-speed customer tokens and kitchen tickets in under 3 seconds, keeping breakfast crowds moving smoothly.' },
      { q: 'Does CafeQR generate dynamic UPI QR on thermal bills?', a: 'Yes. Customers simply scan the printed QR code with GPay, PhonePe, or Paytm to pay the exact amount, eliminating loose coin change delays.' },
      { q: 'Is CafeQR suitable for cloud kitchens along the OMR tech corridor?', a: 'Yes. Cloud kitchens can manage multiple online menus and route KOTs to kitchen screens seamlessly from a single tablet.' },
      { q: 'What printer hardware works best for Chennai cafes?', a: 'Our ₹4,999 starter kit includes a durable 58mm Bluetooth thermal printer, or you can opt for the 80mm Pro high-speed cutter for dine-in restaurants.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want to get started with CafeQR POS for my restaurant in Chennai.'
  },
  {
    slug: 'pos-billing-software-hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    country: 'IN',
    locality: 'Hyderabad',
    regionName: 'Telangana',
    badge: 'FAST-GROWING CAFE & BIRYANI HUB',
    title: 'Cafe & Restaurant POS Software in Hyderabad | CafeQR',
    metaTitle: 'Best Cafe & Restaurant POS Billing Software in Hyderabad | CafeQR',
    metaDescription: 'High-speed POS billing & thermal printer kit for Hyderabad cafes, Irani chai points, and restaurants. Multi-terminal KOT & 100% offline protection.',
    keywords: 'restaurant billing software Hyderabad, cafe POS Madhapur, bakery billing Jubilee Hills, POS machine Gachibowli, CafeQR Hyderabad',
    heroSubtitle: 'Engineered for Hyderabad\'s vibrant late-night drive-ins, Irani chai cafes, Jubilee Hills bistros, and Madhapur IT dining. Multi-terminal KOT routing, dynamic UPI QR on receipts, and offline protection.',
    neighborhoods: 'Madhapur, Jubilee Hills, Banjara Hills, Gachibowli, Kondapur, Hitec City, and Secunderabad',
    specialties: 'Irani chai & biscuit points, biryani dining halls, modern co-working cafes, and late-night food trucks',
    localAdvantage: 'Instant table management, multi-device sync across waiter phones and cashier tablet, with zero cloud downtime.',
    receiptHeader: 'MADHAPUR BIRYANI & CHAI HUB',
    receiptSub: 'Hitec City • Hyderabad',
    receiptItems: [
      { name: '2x Special Mutton Biryani', price: '₹620.00' },
      { name: '4x Irani Chai with Osmania Biscuits', price: '₹120.00' },
      { name: '1x Double Ka Meetha', price: '₹80.00' }
    ],
    receiptSubtotal: '₹820.00',
    receiptTax: '₹41.00 (Telangana GST 5%)',
    receiptTotal: '₹861.00',
    receiptToken: 'TABLE 08 • DINE-IN',
    receiptPaidVia: 'PAID VIA UPI • GPAY',
    faqs: [
      { q: 'Can waiters take orders on their Android phones at dining tables?', a: 'Yes! Waiters can log into the CafeQR mobile interface on their own phones to punch table orders, which instantly print tickets in the kitchen.' },
      { q: 'Does CafeQR handle split bills for corporate groups in Madhapur / Hitec City?', a: 'Yes. Cashiers can split bills by item or by percentage in seconds, making group corporate lunch settlements effortless.' },
      { q: 'Is CafeQR reliable for late-night drive-ins and food trucks in Hyderabad?', a: 'Yes. With 100% offline operation and a portable battery-powered Bluetooth printer, you can bill outside anywhere without internet issues.' },
      { q: 'How does CafeQR help Hyderabad biryani restaurants increase direct sales?', a: 'CafeQR provides a free direct online delivery website with zero aggregator commission, allowing restaurants to keep 100% of delivery revenue.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want to get started with CafeQR POS for my restaurant in Hyderabad.'
  },
  {
    slug: 'pos-billing-software-delhi',
    name: 'Delhi NCR',
    state: 'Delhi',
    country: 'IN',
    locality: 'Delhi NCR',
    regionName: 'Delhi',
    badge: 'NORTH INDIA BISTRO & CAFE CAPITAL',
    title: 'Cafe & Restaurant POS Software in Delhi NCR | CafeQR',
    metaTitle: 'Best Cafe & Restaurant POS Billing Software in Delhi NCR | CafeQR',
    metaDescription: 'Fast POS billing software & thermal printer kit for Delhi, Gurgaon & Noida cafes, bakeries & bistros. Table QR ordering & zero-commission delivery.',
    keywords: 'restaurant billing software Delhi, cafe POS Gurgaon, bakery billing Noida, POS software South Delhi, CafeQR Delhi NCR',
    heroSubtitle: 'Designed for high-AOV cafes, artisan cake studios, and quick-serve outlets in Delhi, Gurgaon, and Noida. Deliver sleek customer QR menus, lightning-fast counter checkout, and direct online delivery.',
    neighborhoods: 'Hauz Khas, Connaught Place, Cyber Hub Gurgaon, Sector 29, Noida Sector 18, and Greater Kailash',
    specialties: 'Artisan specialty cafes, European bistros, patisseries, and high-volume delivery kitchens',
    localAdvantage: 'Modern glassmorphic UI, multi-outlet cloud reports for restaurant owners, and free branded customer ordering website.',
    receiptHeader: 'CYBER HUB CAFE & BAKERY',
    receiptSub: 'DLF Cyber City • Gurgaon NCR',
    receiptItems: [
      { name: '2x Artisan Cold Brew Coffee', price: '₹440.00' },
      { name: '1x Truffle Mushroom Penne Pasta', price: '₹410.00' },
      { name: '1x Avocado & Feta Sourdough Toast', price: '₹320.00' }
    ],
    receiptSubtotal: '₹1,170.00',
    receiptTax: '₹58.50 (GST 5%)',
    receiptTotal: '₹1,228.50',
    receiptToken: 'TABLE 14 • NCR POS',
    receiptPaidVia: 'PAID VIA CREDIT CARD • TAP & PAY',
    faqs: [
      { q: 'Can Delhi NCR cafes use QR codes for table ordering?', a: 'Yes! Customers simply scan the stylish table QR code with their phone camera to view the interactive menu, place orders, and pay directly.' },
      { q: 'Does CafeQR support multi-outlet chain management across Delhi, Gurgaon, and Noida?', a: 'Yes. Owners can track real-time sales, inventory levels, and staff performance across all outlets from a single cloud dashboard.' },
      { q: 'Is the system compliant with Delhi and Haryana GST laws?', a: 'Yes. Invoices include full GST breakdowns with customizable tax rates for food, beverages, and alcoholic service where applicable.' },
      { q: 'What hardware is recommended for premium bistros in Gurgaon and South Delhi?', a: 'Our Pro 80mm Kit (₹7,999) with an automatic paper cutter and customer-facing QR display provides a premium checkout aesthetic.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want to get started with CafeQR POS for my restaurant in Delhi NCR.'
  },
  {
    slug: 'pos-billing-software-pune',
    name: 'Pune',
    state: 'Maharashtra',
    country: 'IN',
    locality: 'Pune',
    regionName: 'Maharashtra',
    badge: 'STUDENT & IT CAFE CAPITAL',
    title: 'Cafe & Restaurant POS Software in Pune | CafeQR',
    metaTitle: 'Best Cafe & Restaurant POS Billing Software in Pune | CafeQR',
    metaDescription: 'Fast POS billing & Bluetooth printer kit for Pune cafes, bakeries & food joints in Koregaon Park, FC Road & Baner. Complete kit starts at ₹4,999.',
    keywords: 'restaurant billing software Pune, cafe POS Koregaon Park, bakery billing FC Road, POS machine Baner, CafeQR Pune',
    heroSubtitle: 'Perfect for Pune\'s bustling student hangouts, Koregaon Park specialty roasteries, and Baner IT corridor eateries. Fast 3-second counter checkout, split-bill options, and offline POS protection.',
    neighborhoods: 'FC Road, Koregaon Park, Baner, Viman Nagar, Kothrud, Kalyani Nagar, and Hinjewadi',
    specialties: 'Youth cafes, tea bars, sandwich & burger joints, and modern cloud kitchens',
    localAdvantage: 'Minimal counter footprint with portable 58mm Bluetooth printer, automatic daily sales summaries via WhatsApp, and zero hidden fees.',
    receiptHeader: 'KOREGAON PARK ROASTERY & BISTRO',
    receiptSub: 'North Main Road • Pune',
    receiptItems: [
      { name: '2x Pour-Over Ethiopian Coffee', price: '₹420.00' },
      { name: '1x Jalapeno Cheese Melt Sandwich', price: '₹220.00' },
      { name: '1x Warm Chocolate Walnut Brownie', price: '₹140.00' }
    ],
    receiptSubtotal: '₹780.00',
    receiptTax: '₹39.00 (Maharashtra GST 5%)',
    receiptTotal: '₹819.00',
    receiptToken: 'TABLE 05 • PUNE POS',
    receiptPaidVia: 'PAID VIA UPI • GPAY',
    faqs: [
      { q: 'Is CafeQR affordable for student cafes and new outlets in Pune?', a: 'Yes! Our ₹4,999 complete starter kit includes both the Bluetooth printer and a 1-year POS license with zero hidden setup fees or monthly surcharges.' },
      { q: 'Can Pune cafes print dynamic UPI QR codes directly on receipts?', a: 'Yes. Every bill prints a scannable UPI QR code for GPay and PhonePe, so students and patrons can settle bills in 2 seconds.' },
      { q: 'Does CafeQR support recipe stock tracking for bakeries and roasteries?', a: 'Yes. Track coffee beans, milk, and bakery ingredients automatically as bills are punched, alerting you before key items run out.' },
      { q: 'How fast is customer support if we need assistance in Pune?', a: 'We provide direct priority WhatsApp and phone support with a typical response time under 10 minutes.' }
    ],
    whatsappMessage: 'Hi CafeQR! I want to get started with CafeQR POS for my restaurant in Pune.'
  }
];

// ── Deep Operator Playbook Builder (Concrete Math & Real Counter Workflows) ──
function buildOperatorGuideHtml(item, isCity) {
  const customGuides = {
    'pos-for-tea-stalls-chai-cafes': `
      <h2>Complete Tea Shop &amp; Chai Counter Billing Playbook</h2>
      <p>A busy tea stall makes its margin on speed and volume, not complicated menus. At ₹15–₹25 per cutting chai or ₹40 per bun maska, losing even 15 seconds per customer writing paper chits or waiting for loose change shrinks your peak morning rush output by 20% to 30%.</p>
      <h3>Real Peak-Hour Math: Paper Chits vs 2-Second Thermal Token</h3>
      <ul>
        <li><strong>Paper &amp; static standee:</strong> Cashier calls out total, checks customer phone screenshot, searches ₹10 coins, and forgets who already got samosas. One missed ₹60 order per hour costs <strong>₹18,000+/month</strong> across a 10-hour shift.</li>
        <li><strong>CafeQR 58mm Bluetooth Kit (₹4,999):</strong> Two screen taps print a crisp numbered token with an exact dynamic UPI QR code. Cashiers never verify fake screenshots manually, and kitchen helpers prepare tokens in exact arrival order.</li>
        <li><strong>Thermal roll economics:</strong> Standard 58mm thermal rolls cost ₹15–₹25 locally and print 250–350 short tea tokens per roll — under <strong>₹0.08 per bill</strong>.</li>
      </ul>
      <h3>Recommended 10-Minute Setup for Chai Cafes</h3>
      <ul>
        <li><strong>Top 12 Fast-Tap Grid:</strong> Put Masala Chai, Ginger Chai, Suleimani, Cold Coffee, Bun Maska, Samosa, Puff, and Vada Pav on Row 1 with bold photos so any helper operates the screen with zero typing.</li>
        <li><strong>Dual UPI + Cash Shift Summary:</strong> Reconcile exact Cash in drawer vs UPI credits in 30 seconds at closing time so staff handover disputes disappear.</li>
        <li><strong>100% Offline Safeguard:</strong> Basement corners and crowded bazaar spots lose mobile data constantly. CafeQR prints receipts locally offline and pushes sales totals to the owner's phone once signal returns.</li>
      </ul>
      <h3>3-Year Total Cost Comparison</h3>
      <p>CafeQR Software Only is <strong>₹2,499 in Year 1</strong> and <strong>₹999/year from Year 2 onward</strong> (₹4,497 total over 3 years). Even with the 58mm Bluetooth thermal printer included at ₹4,999, you own the printer outright — saving ₹12,000–₹30,000+ compared to proprietary handheld POS terminals charging ₹800–₹1,500 every single month.</p>`,
    'pos-for-cloud-kitchens': `
      <h2>How Cloud Kitchens Reclaim 28% Aggregator Commissions</h2>
      <p>On a ₹500 delivery order through Swiggy or Zomato, platform commission, GST on commission, payment charges, and mandatory ad boosts routinely erase <strong>₹140 to ₹165 per order</strong>. For a kitchen dispatching 25 orders a day, that equals <strong>₹1,05,000 to ₹1,23,000 leaving your bank account every single month</strong>.</p>
      <h3>The Repeat-Buyer Direct Conversion Funnel</h3>
      <ul>
        <li><strong>Step 1 — Bag Insert QR:</strong> Drop a ₹2 printed sticker or flyer inside every aggregator parcel: <em>"Order direct next time on our store for 10% off — faster hot dispatch."</em></li>
        <li><strong>Step 2 — Branded 0% Storefront:</strong> Every CafeQR plan includes a mobile-first ordering site under your brand name with UPI, Razorpay, and Cash on Delivery settling straight to your bank at <strong>0% platform commission</strong>.</li>
        <li><strong>Step 3 — Multi-Brand KOT Hub:</strong> Run biryani, burgers, rolls, and dessert brands from one physical kitchen. Incoming orders route automatically to the right prep printer or station tablet with zero missed tickets.</li>
        <li><strong>Step 4 — Owned WhatsApp Retention:</strong> Because CafeQR never masks customer phone numbers, you can message loyal Friday regulars directly with weekend combo offers instead of paying CPC ads on marketplace apps.</li>
      </ul>
      <h3>Hardware Checklist for High-Volume Delivery Desks</h3>
      <p>Single-brand dark kitchens start fast with the <strong>₹4,999 58mm Bluetooth Kit</strong> or their existing Android tablet plus ₹2,499/yr software license. Multi-brand kitchens dispatching 80+ parcels/day upgrade to the <strong>₹7,999 Pro 80mm Auto-Cutter Kit</strong> so KOT slips and customer packing slips cut cleanly without tearing queues.</p>
      <h3>3-Year Software Savings</h3>
      <p>Shifting just <strong>30% of repeat orders</strong> on 300 monthly ₹450 bills saves over <strong>₹1.45 Lakh per year</strong> — while CafeQR costs ₹2,499 in Year 1 and ₹999/yr renewal. Test your exact numbers inside our <a href="/tools/aggregator-commission-calculator/" style="color:#C2410C;font-weight:700;">0% Commission Savings Calculator</a>.</p>`,
    'pos-for-pizzerias': `
      <h2>Pizzeria &amp; Italian Cafe Counter-to-Oven Playbook</h2>
      <p>Pizza orders break generic billing apps because one single ticket can carry 12-inch vs 9-inch sizes, sourdough vs cheese-burst crusts, half-and-half toppings, extra dips, and garlic bread combos — all needing to hit the oven deck hot and error-free while drinks go separately to the cold bar.</p>
      <h3>Eliminating Oven Mistakes During Friday Dinner Rush</h3>
      <ul>
        <li><strong>1-Tap Crust &amp; Split-Topping Modifiers:</strong> Staff tap <em>Size → Crust → Half 1 / Half 2</em> on visual buttons instead of scribbling sloppy notes on KOT paper slips. Zero wasted dough or remade pies.</li>
        <li><strong>Station-Specific KOT Routing:</strong> Route pizzas and baked starters directly to the 80mm oven thermal printer while shakes, sodas, and iced teas print at the beverage counter.</li>
        <li><strong>Combo &amp; Happy-Hour Pricing:</strong> Pre-configure buy-1-get-1 or family combo pricing once so weekend staff never apply wrong discounts manually.</li>
      </ul>
      <h3>Direct Pizza Delivery Economics (₹700 Ticket Example)</h3>
      <p>On a ₹700 direct family pizza order, marketplace commissions consume <strong>₹196–₹210</strong>. Printing a direct-order QR sticker right on the pizza box lid moves neighborhood repeat families to your zero-commission CafeQR delivery store — saving <strong>₹196 on every single box</strong>. Plus, your counter keeps printing KOTs cleanly even if venue Wi-Fi drops mid-service.</p>
      <h3>3-Year Cost &amp; Hardware Setup</h3>
      <p>High-volume pizzerias pair the <strong>₹7,999 Pro 80mm Auto-Cutter Kit</strong> at the oven desk with any existing Android tablet or phone for floor servers. Software renews at just <strong>₹999/year after Year 1</strong> (₹32 USD/yr globally).</p>`,
  };

  if (customGuides[item.slug]) {
    return customGuides[item.slug];
  }

  if (isCity) {
    return `
      <h2>Why ${item.name} Operators Choose CafeQR Over Legacy POS</h2>
      <p>Running food and retail counters around ${item.neighborhoods} demands zero-lag checkout during peak hours, clean GST reporting, and dependable offline protection when broadband or mobile data flickers. CafeQR specializes in ${item.specialties} — replacing bulky ₹25,000+ desktop PCs with a clean Android, iPad, or Windows setup paired with universal ESC/POS thermal printers.</p>
      <h3>Local Operational Advantage in ${item.name}</h3>
      <ul>
        <li><strong>Fast Deployment:</strong> ${item.localAdvantage}</li>
        <li><strong>No Renewal Traps:</strong> ₹2,499 Year-1 software (or ₹4,999 complete with 58mm Bluetooth printer) and just <strong>₹999/year renewal from Year 2</strong> — saving ₹15,000+ annually compared to legacy AMC contracts.</li>
        <li><strong>0% Commission Direct Ordering:</strong> Give loyal regulars in ${item.name} a branded ordering link with dynamic UPI settlement straight to your bank instead of losing 28% per bill to delivery aggregators.</li>
        <li><strong>100% Offline Safeguard:</strong> Keep billing and printing thermal tokens even during sudden Wi-Fi outages; cloud reports sync automatically once connected.</li>
      </ul>
      <h3>Get Started in 3 Simple Steps</h3>
      <p>1) Share your menu photos or Excel sheet on WhatsApp for free digitization. 2) Connect your existing 58mm/80mm printer or unbox the pre-tested CafeQR starter kit delivered in 2–4 business days. 3) Go live with CGST/SGST tax slabs and dynamic UPI QR receipts in under 15 minutes.</p>`;
  }

  return `
      <h2>Operational Rollout &amp; Cost Breakdown for ${item.name}</h2>
      <p>Generic accounting tools slow down peak queues and require costly add-ons just to print receipts or share digital catalogs. CafeQR puts counter billing, barcode/modifier workflows, GST invoicing, and a zero-commission direct ordering website inside one fast interface built to run on any Android phone, tablet, iPad, or Windows PC.</p>
      <h3>30-Minute Setup &amp; Hardware Checklist</h3>
      <ul>
        <li><strong>Choose Your Counter Footprint:</strong> Use existing phones/PCs with the <strong>₹2,499 Year-1 Software License</strong>, pick the portable <strong>₹4,999 58mm Bluetooth Kit</strong> for compact desks, or select the <strong>₹7,999 Pro 80mm Auto-Cutter Kit</strong> for high-volume lanes.</li>
        <li><strong>Free Menu / SKU Import:</strong> Send your item list, photos, or Excel sheet via WhatsApp — our team maps categories, taxes, variants, and pricing for free.</li>
        <li><strong>Dynamic UPI &amp; Offline Protection:</strong> Every receipt prints exact payment totals with UPI QR while keeping 100% offline billing active during network drops.</li>
        <li><strong>Low Long-Term TCO:</strong> Year 2+ software renewal is just <strong>₹999/year</strong> (about ₹2.7/day), with zero commission cuts on direct online orders.</li>
      </ul>`;
}

// ── Master HTML Template Generator (Agency-Grade, International Standard) ──
function generateCustomPageHtml(item, isCity) {
  const breadcrumbCategory = isCity ? 'Locations' : 'Solutions';
  const whatsappUrl = `https://wa.me/917012120844?text=${encodeURIComponent(item.whatsappMessage)}`;

  // FAQ Schema JSON-LD
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': item.faqs.map(f => ({
      '@type': 'Question',
      'name': f.q,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': f.a
      }
    }))
  };

  const businessSchema = isCity ? {
    '@type': 'LocalBusiness',
    'name': `CafeQR POS Billing Software ${item.name}`,
    'telephone': '+917012120844',
    'address': {
      '@type': 'PostalAddress',
      'addressLocality': item.locality,
      'addressRegion': item.regionName,
      'addressCountry': item.country
    },
    'priceRange': '₹₹'
  } : {
    '@type': 'Service',
    'name': `CafeQR POS Billing System for ${item.name}`,
    'provider': {
      '@type': 'Organization',
      'name': 'CafeQR POS'
    }
  };

  return `<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>${item.title}</title>
  <meta name="description" content="${item.metaDescription}">
  <meta name="keywords" content="${item.keywords}">
  <link rel="canonical" href="https://www.cafeqr.in/${item.slug}/">
  <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM Context">

  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="CafeQR POS & ERP">
  <meta property="og:url" content="https://www.cafeqr.in/${item.slug}/">
  <meta property="og:title" content="${item.metaTitle}">
  <meta property="og:description" content="${item.metaDescription}">
  <meta property="og:image" content="https://www.cafeqr.in/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://www.cafeqr.in/og-image.png">

  <!-- Mobile & Icons -->
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="shortcut icon" href="/logo.png">
  <link rel="apple-touch-icon" href="/logo.png">

  <!-- Schema.org Structured Data -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "CafeQR POS & ERP — ${item.name}",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Android, Windows, Web, iOS",
        "offers": {
          "@type": "Offer",
          "price": "4999",
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock",
          "seller": { "@type": "Organization", "name": "CafeQR LLP" }
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "5.0",
          "reviewCount": "48",
          "bestRating": "5"
        }
      },
      {
        "@type": "Organization",
        "name": "CafeQR POS & ERP",
        "legalName": "CafeQR LLP",
        "parentOrganization": { "@type": "Organization", "name": "SharpINtell" },
        "url": "https://www.cafeqr.in/",
        "logo": "https://www.cafeqr.in/logo.png",
        "sameAs": [
          "https://www.youtube.com/@Cafe_QR",
          "https://www.instagram.com/cafe_qr_/",
          "https://www.facebook.com/profile.php?id=61582602114493",
          "https://www.threads.com/@cafe_qr_",
          "https://www.linkedin.com/company/cafe-qr/"
        ]
      },
      {
        "@type": "Product",
        "name": "CafeQR Starter Billing Machine Kit for ${item.name}",
        "image": "https://www.cafeqr.in${item.printerImg}",
        "description": "All-in-one POS billing machine starter kit for ${item.name}. Includes ${item.printerName}, 1-year CafeQR POS license, dynamic UPI QR on bill, and 100% offline billing safeguard.",
        "sku": "CQR-${item.slug.toUpperCase()}-KIT",
        "brand": { "@type": "Brand", "name": "CafeQR" },
        "offers": {
          "@type": "Offer",
          "url": "https://www.cafeqr.in/${item.slug}/",
          "price": "4999",
          "priceCurrency": "INR",
          "validFrom": "2026-01-01",
          "priceValidUntil": "2027-12-31",
          "itemCondition": "https://schema.org/NewCondition",
          "availability": "https://schema.org/InStock",
          "seller": { "@type": "Organization", "name": "CafeQR POS" },
          "shippingDetails": {
            "@type": "OfferShippingDetails",
            "shippingRate": { "@type": "MonetaryAmount", "value": "0", "currency": "INR" },
            "shippingDestination": [{ "@type": "DefinedRegion", "addressCountry": "IN" }],
            "deliveryTime": {
              "@type": "ShippingDeliveryTime",
              "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "d" },
              "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 4, "unitCode": "d" }
            }
          },
          "hasMerchantReturnPolicy": {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "IN",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": 7,
            "returnMethod": "https://schema.org/ReturnByMail",
            "returnFees": "https://schema.org/FreeReturn"
          }
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "5.0",
          "reviewCount": "48",
          "bestRating": "5"
        }
      },
      ${JSON.stringify(businessSchema)},
      ${JSON.stringify(faqSchema)},
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.cafeqr.in/" },
          { "@type": "ListItem", "position": 2, "name": "${breadcrumbCategory}", "item": "https://www.cafeqr.in/compare/" },
          { "@type": "ListItem", "position": 3, "name": "${item.name}", "item": "https://www.cafeqr.in/${item.slug}/" }
        ]
      }
    ]
  }
  </script>

  <style>
    :root {
      --primary: #F97316;
      --cta: #EA580C;
      --zinc-900: #0F172A;
      --zinc-800: #1E293B;
      --zinc-700: #334155;
      --zinc-600: #475569;
      --zinc-500: #64748B;
      --zinc-200: #E2E8F0;
      --zinc-100: #F1F5F9;
      --zinc-50: #FAFAFA;
      --green-600: #15803D;
      --green-50: #F0FDF4;
      --green-200: #BBF7D0;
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
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--zinc-200);
      padding: 0.85rem 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 50;
    }
    .cqr-brand { display: inline-flex; align-items: center; gap: 0.5rem; text-decoration: none; color: #0F172A; }
    .cqr-brand img { width: 36px; height: 36px; object-fit: contain; border-radius: 6px; }
    .cqr-brand-text { display: flex; flex-direction: column; line-height: 1; text-align: left; }
    .cqr-brand-text strong { font-size: 1.25rem; font-weight: 800; letter-spacing: -0.03em; color: #0F172A; }
    .cqr-brand-text span { font-size: 0.625rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.22em; color: #C2410C; margin-top: 2px; }
    .cqr-nav-right { display: flex; align-items: center; gap: 0.6rem; }
    .cqr-ghost { border: 1px solid var(--zinc-200); background: #fff; color: var(--zinc-900); padding: 0.5rem 0.95rem; border-radius: 9999px; font-weight: 700; font-size: 0.82rem; text-decoration: none; }
    @media (max-width: 520px) { .cqr-ghost { display: none; } }
    .nav-cta {
      background: var(--cta);
      color: white;
      padding: 0.55rem 1.15rem;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 0.82rem;
      text-decoration: none;
      transition: background 0.15s;
    }
    .nav-cta:hover { background: var(--primary); }

    .container { max-width: 1080px; margin: 0 auto; padding: 3rem 1.5rem; }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: #FFEDD5;
      color: #C2410C;
      padding: 0.35rem 0.85rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 1.25rem;
    }

    h1 {
      font-size: 2.5rem;
      line-height: 1.15;
      font-weight: 900;
      letter-spacing: -0.03em;
      margin-bottom: 1.25rem;
      color: var(--zinc-900);
    }
    @media (min-width: 768px) { h1 { font-size: 3.25rem; } }

    .hero-lead {
      font-size: 1.15rem;
      color: var(--zinc-600);
      max-width: 780px;
      margin-bottom: 2rem;
    }

    .cta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      align-items: center;
      margin-bottom: 3rem;
    }
    .btn-main {
      background: #15803D;
      color: white;
      padding: 0.85rem 1.65rem;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 0.94rem;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      box-shadow: 0 4px 14px rgba(21, 128, 61, 0.24);
    }
    .btn-main:hover { background: #16A34A; }
    .btn-sec {
      background: var(--cta);
      color: white;
      padding: 0.85rem 1.65rem;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 0.94rem;
      text-decoration: none;
      box-shadow: 0 6px 18px rgba(234, 88, 12, 0.24);
    }
    .btn-sec:hover { background: var(--primary); }

    /* ── Sector Thermal Receipt Visual Box ──────────────────────────────── */
    .showcase-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2rem;
      background: white;
      border: 1px solid var(--zinc-200);
      border-radius: 1.5rem;
      padding: 2rem;
      margin: 3rem 0;
      box-shadow: 0 8px 30px rgba(0,0,0,0.04);
      align-items: center;
    }
    @media (min-width: 768px) { .showcase-grid { grid-template-columns: 1fr 1.1fr; padding: 2.5rem; } }

    .receipt-paper {
      background: #FEFCE8;
      border: 1px solid #FEF08A;
      border-radius: 0.75rem;
      padding: 1.5rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
      color: #1E293B;
      font-size: 0.85rem;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
      position: relative;
    }
    .receipt-paper::after {
      content: "";
      position: absolute;
      bottom: -8px;
      left: 0;
      right: 0;
      height: 8px;
      background: radial-gradient(circle, transparent, transparent 50%, #FEFCE8 50%, #FEFCE8 100%);
      background-size: 12px 12px;
    }
    .receipt-header { text-align: center; border-bottom: 1px dashed #CBD5E1; padding-bottom: 0.75rem; margin-bottom: 0.75rem; }
    .receipt-title { font-weight: 900; font-size: 1rem; color: #0F172A; }
    .receipt-sub { font-size: 0.75rem; color: #64748B; }
    .receipt-line { display: flex; justify-content: space-between; margin-bottom: 0.35rem; }
    .receipt-totals { border-top: 1px dashed #CBD5E1; border-bottom: 2px solid #0F172A; padding: 0.5rem 0; margin: 0.5rem 0; font-weight: 800; font-size: 0.95rem; }
    .receipt-token { text-align: center; background: #DCFCE7; color: #166534; font-weight: 900; padding: 0.4rem; border-radius: 0.5rem; margin-top: 0.5rem; font-size: 0.8rem; }
    .receipt-footer-tag { text-align: center; font-size: 0.7rem; color: #94A3B8; margin-top: 0.5rem; }

    .showcase-info h3 { font-size: 1.75rem; font-weight: 900; margin-bottom: 0.75rem; line-height: 1.2; }
    .showcase-info p { color: var(--zinc-600); margin-bottom: 1.25rem; font-size: 0.95rem; }
    .feature-check-list { list-style: none; space-y: 0.5rem; }
    .feature-check-list li { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; font-weight: 600; color: var(--zinc-700); margin-bottom: 0.5rem; }

    /* ── Feature Cards ─────────────────────────────────────────────────── */
    .grid-3 {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.5rem;
      margin: 3rem 0;
    }
    @media (min-width: 768px) { .grid-3 { grid-template-columns: repeat(3, 1fr); } }

    .card {
      background: white;
      border: 1px solid var(--zinc-200);
      border-radius: 1.25rem;
      padding: 1.75rem;
      box-shadow: 0 4px 20px rgba(0,0,0,0.03);
    }
    .card h3 { font-size: 1.15rem; font-weight: 800; margin-bottom: 0.5rem; }
    .card p { font-size: 0.9rem; color: var(--zinc-600); line-height: 1.5; }

    /* ── Comparison Table ──────────────────────────────────────────────── */
    .comparison-section { margin: 4rem 0; }
    .comparison-section h2 { font-size: 1.75rem; font-weight: 900; margin-bottom: 1.5rem; text-align: center; }
    .table-wrap { overflow-x: auto; background: white; border-radius: 1.25rem; border: 1px solid var(--zinc-200); box-shadow: 0 4px 20px rgba(0,0,0,0.03); }
    table { width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem; }
    th, td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--zinc-200); }
    th { background: var(--zinc-100); font-weight: 800; color: var(--zinc-800); }
    td:nth-child(2) { font-weight: 700; color: #15803D; background: #F0FDF4; }
    td:nth-child(3) { color: var(--zinc-500); }

    /* ── Pricing Box ───────────────────────────────────────────────────── */
    .pricing-box {
      background: white;
      border: 2px solid var(--primary);
      border-radius: 1.5rem;
      padding: 2.5rem;
      margin: 3.5rem 0;
      text-align: center;
      box-shadow: 0 10px 30px rgba(249, 115, 22, 0.1);
    }
    .price-val { font-size: 3rem; font-weight: 900; color: var(--zinc-900); margin: 0.5rem 0; }

    /* ── Trust Badges ──────────────────────────────────────────────────── */
    .trust-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      margin: 2.5rem 0;
    }
    @media (min-width: 768px) { .trust-grid { grid-template-columns: repeat(4, 1fr); } }
    .trust-item {
      background: white;
      border: 1px solid var(--zinc-200);
      border-radius: 1rem;
      padding: 1.25rem 1rem;
      text-align: center;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--zinc-700);
    }
    .trust-icon { font-size: 1.5rem; display: block; margin-bottom: 0.35rem; }

    /* ── FAQ Accordion ─────────────────────────────────────────────────── */
    .faq-section { margin: 4rem 0; }
    .faq-section h2 { font-size: 1.75rem; font-weight: 900; margin-bottom: 1.5rem; text-align: center; }
    .guide-section {
      background: white;
      border: 1px solid var(--zinc-200);
      border-radius: 1.25rem;
      padding: 2rem;
      margin: 2.5rem 0;
      box-shadow: 0 4px 20px rgba(0,0,0,0.03);
    }
    .guide-section h2 { font-size: 1.5rem; font-weight: 900; margin-bottom: 0.75rem; color: var(--zinc-900); }
    .guide-section h3 { font-size: 1.1rem; font-weight: 800; margin: 1.25rem 0 0.45rem; color: var(--zinc-900); }
    .guide-section p { color: var(--zinc-600); font-size: 0.94rem; line-height: 1.7; margin-bottom: 0.85rem; }
    .guide-section ul { margin: 0.5rem 0 1rem 1.25rem; color: var(--zinc-700); font-size: 0.92rem; line-height: 1.65; }
    .guide-section li { margin-bottom: 0.4rem; }
    .mesh-box {
      background: white;
      border: 1px solid var(--zinc-200);
      border-radius: 1.25rem;
      padding: 1.75rem;
      margin: 2.5rem 0 0;
    }
    .mesh-box h3 { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--zinc-500); margin: 1rem 0 0.6rem; font-weight: 800; }
    .mesh-box h3:first-child { margin-top: 0; }
    .mesh-pills { display: flex; flex-wrap: wrap; gap: 0.45rem; }
    .mesh-pills a {
      background: var(--zinc-100);
      color: var(--zinc-800);
      text-decoration: none;
      padding: 0.35rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .mesh-pills a:hover { background: #FFEDD5; color: #C2410C; }
    details {
      background: white;
      border: 1px solid var(--zinc-200);
      border-radius: 1rem;
      margin-bottom: 1rem;
      padding: 1.25rem;
      transition: all 0.2s;
    }
    details[open] { border-color: var(--primary); box-shadow: 0 4px 15px rgba(249, 115, 22, 0.08); }
    summary {
      font-weight: 800;
      font-size: 1rem;
      cursor: pointer;
      list-style: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: var(--zinc-900);
    }
    summary::-webkit-details-marker { display: none; }
    summary::after { content: "+"; font-size: 1.4rem; color: var(--primary); font-weight: 900; }
    details[open] summary::after { content: "−"; }
    details p { margin-top: 0.85rem; color: var(--zinc-600); font-size: 0.9rem; line-height: 1.6; }

    footer.cqr-footer {
      border-top: 1px solid var(--zinc-200);
      background: #FFFFFF;
      padding: 2.25rem 1.5rem;
      font-size: 0.82rem;
      color: #475569;
    }
    .cqr-footer-inner { max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; gap: 1rem; align-items: center; text-align: center; }
    .cqr-footer-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem 1.1rem; }
    .cqr-footer-links a { color: #334155; text-decoration: none; font-weight: 600; }
    .cqr-footer-links a:hover { color: #F97316; }
    .cqr-footer-socials { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; }
    .cqr-footer-socials a { width: 32px; height: 32px; border-radius: 9999px; background: #F1F5F9; border: 1px solid #E2E8F0; color: #475569; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
    .cqr-footer-socials a:hover { color: #F97316; background: #FFF7ED; border-color: #FED7AA; }
    .cqr-legal { color: #64748B; font-size: 0.78rem; }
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
      <a href="https://pos.cafeqr.in/demo" class="nav-cta">Try Live Demo</a>
    </div>
  </header>

  <main class="container">
    <div class="badge">${item.badge}</div>
    <h1>${item.metaTitle}</h1>
    <p class="hero-lead">${item.heroSubtitle}</p>

    <div class="cta-row">
      <a href="https://pos.cafeqr.in/demo" class="btn-sec">Try Free Live Demo &rarr;</a>
      <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn-main">WhatsApp Demo</a>
    </div>

    <!-- ── Sector-Specific Thermal Receipt Showcase ─────────────────────── -->
    <div class="showcase-grid">
      <div>
        <div class="receipt-paper">
          <div class="receipt-header">
            <div class="receipt-title">${item.receiptHeader}</div>
            <div class="receipt-sub">${item.receiptSub}</div>
          </div>
          <div style="margin: 0.75rem 0;">
            ${item.receiptItems.map(it => `
            <div class="receipt-line">
              <span>${it.name}</span>
              <span style="font-weight: 700;">${it.price}</span>
            </div>`).join('')}
          </div>
          <div class="receipt-line" style="font-size: 0.75rem; color: #64748B;">
            <span>Subtotal</span>
            <span>${item.receiptSubtotal}</span>
          </div>
          <div class="receipt-line" style="font-size: 0.75rem; color: #64748B;">
            <span>Taxes & GST</span>
            <span>${item.receiptTax}</span>
          </div>
          <div class="receipt-line receipt-totals">
            <span>TOTAL DUE</span>
            <span style="color: #15803D;">${item.receiptTotal}</span>
          </div>
          <div class="receipt-token">${item.receiptToken}</div>
          <div class="receipt-footer-tag">${item.receiptPaidVia}</div>
        </div>
      </div>

      <div class="showcase-info">
        <span class="badge" style="margin-bottom: 0.75rem;">LIVE THERMAL BILL PREVIEW</span>
        <h3>Built for the Real-World Operations of ${item.name}</h3>
        <p>${item.showcaseDesc || 'No generic templates or slow legacy software. CafeQR is calibrated for fast counter turnover, instant Bluetooth printing, and zero internet downtime.'}</p>
        <ul class="feature-check-list">
          ${(item.showcaseBullets || [
      '✓ 2-second wireless ESC/POS Bluetooth printing',
      '✓ Dynamic UPI QR code generated on every bill',
      '✓ 100% offline billing safeguard during network drops',
      '✓ Zero commissions on your branded delivery website'
    ]).map(b => `<li>${b}</li>`).join('\n          ')}
        </ul>
      </div>
    </div>

    <!-- ── Core Pain Points & Solutions ────────────────────────────────── -->
    <div class="grid-3">
      ${(item.painPoints || []).map(p => `
      <div class="card">
        <h3>⚡ ${p.title}</h3>
        <p>${p.desc}</p>
      </div>`).join('')}
    </div>

    <!-- ── Comparison Table ────────────────────────────────────────────── -->
    <section class="comparison-section">
      <h2>${item.comparisonHeading || 'Why Food Businesses Upgrade to CafeQR'}</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Operational Capability</th>
              <th>CafeQR Solution</th>
              <th>Legacy POS / Aggregators</th>
            </tr>
          </thead>
          <tbody>
            ${(item.comparison || [
      { feature: 'Upfront Hardware Setup', cafeqr: '₹4,999 (Bluetooth Printer Included)', legacy: '₹25,000 – ₹45,000 proprietary machines' },
      { feature: 'Delivery Commission Cut', cafeqr: '0% Commission (Free Direct Store)', legacy: '28% – 33% (Swiggy / Zomato)' },
      { feature: 'Offline Counter Billing', cafeqr: '100% Offline Safeguard', legacy: 'Freezes when Wi-Fi drops' },
      { feature: 'Onboarding & Menu Setup', cafeqr: '10 Minutes via WhatsApp', legacy: '3 to 7 days manual configuration' }
    ]).map(r => `
            <tr>
              <td><strong>${r.feature}</strong></td>
              <td>${r.cafeqr}</td>
              <td>${r.legacy}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- ── Trust Badges ────────────────────────────────────────────────── -->
    <div class="trust-grid">
      <div class="trust-item"><span class="trust-icon">🛡️</span> 1-Year Hardware Warranty</div>
      <div class="trust-item"><span class="trust-icon">⚡</span> 10-Min Menu Setup Guarantee</div>
      <div class="trust-item"><span class="trust-icon">📶</span> 100% Offline Billing Safeguard</div>
      <div class="trust-item"><span class="trust-icon">⭐</span> 5.0★ Google Verified Ratings</div>
    </div>

    <!-- ── Pricing Box ─────────────────────────────────────────────────── -->
    <div class="pricing-box">
      <div class="badge">ALL-IN-ONE STARTER BUNDLE</div>
      <h2>CafeQR Complete Starter Hardware Kit</h2>
      <p style="color: var(--zinc-600); margin-top: 0.5rem;">Everything you need to launch professional billing in 10 minutes</p>
      <div class="price-val">₹4,999 <span style="font-size: 1rem; color: var(--zinc-500); font-weight: normal;">/ all-inclusive</span></div>
      <p style="color: #16A34A; font-weight: 700; margin-bottom: 1.5rem;">✓ Portable 58mm Bluetooth Printer Included + 1-Year Full POS License</p>
      <a href="${whatsappUrl}" target="_blank" class="btn-main" style="padding: 1rem 2rem;">
        Claim Starter Kit for ${item.name} &rarr;
      </a>
    </div>

    <!-- ── Operator Playbook & ROI Deep-Dive ───────────────────────────── -->
    <section class="guide-section">
      ${buildOperatorGuideHtml(item, isCity)}
    </section>

    <!-- ── FAQ Accordion with Schema.org Rich Snippets ─────────────────── -->
    <section class="faq-section">
      <h2>Frequently Asked Questions</h2>
      ${item.faqs.map(f => `
      <details>
        <summary>${f.q}</summary>
        <p>${f.a}</p>
      </details>`).join('')}
    </section>

    <!-- ── Contextual Internal Link Mesh ───────────────────────────────── -->
    <nav class="mesh-box" aria-label="Related CafeQR solutions and locations">
      <h3>Related Industry Solutions</h3>
      <div class="mesh-pills">
        <a href="/pos-for-restaurants/">Restaurants</a>
        <a href="/pos-for-cafes/">Cafes &amp; QSR</a>
        <a href="/pos-for-tea-stalls-chai-cafes/">Tea Stalls &amp; Chai Cafes</a>
        <a href="/pos-for-cloud-kitchens/">Cloud Kitchens</a>
        <a href="/pos-for-bakeries/">Bakeries &amp; Cake Studios</a>
        <a href="/pos-for-ice-cream-dessert-parlors/">Ice Cream &amp; Desserts</a>
        <a href="/pos-for-pizzerias/">Pizzerias</a>
        <a href="/pos-for-food-trucks/">Food Trucks</a>
        <a href="/pos-for-retail-stores/">Retail &amp; Kirana</a>
        <a href="/pos-for-grocery-supermarkets/">Grocery &amp; Supermarkets</a>
        <a href="/pos-for-boutiques/">Fashion &amp; Boutiques</a>
      </div>
      <h3>Compare Alternatives &amp; Free Tools</h3>
      <div class="mesh-pills">
        <a href="/compare/small-business-pos/">Small Business POS Guide</a>
        <a href="/vs/petpooja/">CafeQR vs Petpooja</a>
        <a href="/vs/dotpe/">CafeQR vs DotPe</a>
        <a href="/vs/vyapar/">CafeQR vs Vyapar</a>
        <a href="/vs/posist/">CafeQR vs Posist</a>
        <a href="/vs/loyverse/">CafeQR vs Loyverse</a>
        <a href="/vs/square/">CafeQR vs Square</a>
        <a href="/vs/toast/">CafeQR vs Toast</a>
        <a href="/bluetooth-thermal-printer-billing/">Bluetooth Printer Guide</a>
        <a href="/tools/aggregator-commission-calculator/">0% Commission Calculator</a>
        <a href="/tools/gst-vat-bill-generator/">Free GST/VAT PDF Invoice Maker</a>
        <a href="/blog/best-pos-billing-software-2026/">Best POS Software 2027</a>
      </div>
      <h3>India Cities &amp; Global Hubs</h3>
      <div class="mesh-pills">
        <a href="/pos-billing-software-kochi/">Kochi</a>
        <a href="/pos-billing-software-bangalore/">Bangalore</a>
        <a href="/pos-billing-software-calicut/">Calicut</a>
        <a href="/pos-billing-software-mumbai/">Mumbai</a>
        <a href="/pos-billing-software-chennai/">Chennai</a>
        <a href="/pos-billing-software-hyderabad/">Hyderabad</a>
        <a href="/pos-billing-software-delhi/">Delhi NCR</a>
        <a href="/pos-billing-software-pune/">Pune</a>
        <a href="/pos-billing-software-uk/">UK</a>
        <a href="/pos-billing-software-usa/">USA</a>
        <a href="/pos-billing-software-dubai/">Dubai UAE</a>
        <a href="/pos-billing-software-singapore/">Singapore</a>
        <a href="/pos-billing-software-malaysia/">Malaysia</a>
        <a href="/pos-billing-software-saudi-arabia/">Saudi Arabia</a>
      </div>
    </nav>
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

// ── Main Execution ───────────────────────────────────────────────────────────
async function run() {
  console.log('🚀 Starting Deeply-Customized Matrix Generation...');

  // 1. Generate Niche Pages
  for (const n of niches) {
    const itemDir = path.join(publicDir, n.slug);
    if (!fs.existsSync(itemDir)) fs.mkdirSync(itemDir, { recursive: true });
    const htmlPath = path.join(itemDir, 'index.html');
    fs.writeFileSync(htmlPath, generateCustomPageHtml(n, false), 'utf-8');
    console.log(`✓ Generated Customized Niche Page: ${n.slug}/index.html`);
  }

  // 2. Generate City Pages
  for (const c of cities) {
    const itemDir = path.join(publicDir, c.slug);
    if (!fs.existsSync(itemDir)) fs.mkdirSync(itemDir, { recursive: true });
    const htmlPath = path.join(itemDir, 'index.html');
    fs.writeFileSync(htmlPath, generateCustomPageHtml(c, true), 'utf-8');
    console.log(`✓ Generated Customized City Page: ${c.slug}/index.html`);
  }

  // 3. Sync Sitemap.xml
  const allItems = [...niches, ...cities];
  const sitemapPath = path.join(publicDir, 'sitemap.xml');
  let sitemapContent = fs.readFileSync(sitemapPath, 'utf-8');

  for (const item of allItems) {
    const pageUrl = `https://www.cafeqr.in/${item.slug}/`;
    if (!sitemapContent.includes(pageUrl)) {
      const entry = `  <url>
    <loc>${pageUrl}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>
`;
      sitemapContent = sitemapContent.replace('</urlset>', `${entry}</urlset>`);
      console.log(`✓ Added to sitemap: ${pageUrl}`);
    }
  }
  fs.writeFileSync(sitemapPath, sitemapContent, 'utf-8');

  // 4. Sync llms.txt
  const llmsPath = path.join(publicDir, 'llms.txt');
  let llmsContent = fs.readFileSync(llmsPath, 'utf-8');

  for (const item of allItems) {
    const pageUrl = `https://www.cafeqr.in/${item.slug}/`;
    if (!llmsContent.includes(pageUrl)) {
      const entry = `- [${item.name} POS Software](${pageUrl}): ${item.metaDescription || item.title}\n`;
      llmsContent += entry;
      console.log(`✓ Added to llms.txt: ${pageUrl}`);
    }
  }
  fs.writeFileSync(llmsPath, llmsContent, 'utf-8');

  console.log(`\n🎉 All ${allItems.length} Custom Pages Successfully Upgraded to International Standard!`);
}

run().catch(console.error);
