import { useMemo, useState, type ChangeEvent } from 'react';
import {
  Download,
  Printer,
  Plus,
  Trash2,
  Upload,
  X,
  FileText,
  Sparkles,
  CheckCircle2,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import {
  computeInvoiceTotals,
  exportInvoicePdf,
  formatMoney,
  type DocumentKind,
  type InvoiceLineItem,
  type InvoiceToolState,
  type PaperFormat,
  type PaymentStatus,
  type PriceMode,
  type TaxRegime,
} from '../utils/generateToolInvoicePdf';
import { trackEvent } from '../utils/analytics';

const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'India (INR ₹)' },
  { code: 'USD', symbol: '$', label: 'United States (USD $)' },
  { code: 'GBP', symbol: '£', label: 'United Kingdom (GBP £)' },
  { code: 'AED', symbol: 'AED ', label: 'UAE / Dubai (AED)' },
  { code: 'SAR', symbol: 'SAR ', label: 'Saudi Arabia (SAR)' },
  { code: 'SGD', symbol: 'S$', label: 'Singapore (SGD S$)' },
  { code: 'MYR', symbol: 'RM ', label: 'Malaysia (MYR RM)' },
  { code: 'EUR', symbol: '€', label: 'Europe (EUR €)' },
];

const ACCENT_PRESETS = ['#EA6310', '#0F172A', '#16A34A', '#2563EB', '#7C3AED', '#DC2626'];

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

function makeItemId(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

const PRESETS: Record<string, Partial<InvoiceToolState>> = {
  restaurantGst: {
    docKind: 'TAX INVOICE',
    paperFormat: 'A4',
    currencyCode: 'INR',
    currencySymbol: '₹',
    taxRegime: 'GST_SPLIT',
    priceMode: 'EXCLUSIVE',
    roundOffEnabled: true,
    sellerName: 'Aroma Brew & Roasters',
    sellerBranch: 'MG Road Flagship Cafe',
    sellerAddress: '14/882 MG Road, Ernakulam, Kochi, Kerala 682016',
    sellerPhone: '+91 98470 00112',
    sellerEmail: 'billing@aromabrew.in',
    sellerTaxLabel: 'GSTIN',
    sellerTaxId: '32ABCDE1234F1Z5',
    sellerLicense: 'FSSAI 11324007000192',
    placeOfSupply: 'Kerala (32)',
    invoiceNo: 'INV-2026-1048',
    orderNo: 'ORD-048',
    paymentStatus: 'PAID',
    paymentMethod: 'UPI QR (GPay)',
    buyerName: 'Walk-in / Table 04 Guest',
    buyerPhone: '+91 98950 11223',
    buyerAddress: 'Kochi, Kerala',
    buyerTaxId: '',
    extraDiscount: 0,
    bankDetails: 'UPI ID: aromabrew@okaxis\nBank: HDFC Bank, MG Road • A/C: 50200019283711 • IFSC: HDFC0000124',
    notes: 'All prices subject to applicable GST. Thank you for dining with us.',
    signatoryName: 'Authorized Signatory',
    footerText: 'Thank you for your business! Visit again soon.',
    items: [
      { id: '1', name: 'Artisan Cappuccino (Regular)', hsn: '996331', qty: 2, unit: 'cups', unitPrice: 180, taxRate: 5, discount: 0 },
      { id: '2', name: 'Grilled Paneer Ciabatta Sandwich', hsn: '996331', qty: 1, unit: 'pcs', unitPrice: 260, taxRate: 5, discount: 0 },
      { id: '3', name: 'Belgian Chocolate Truffle Pastry', hsn: '190590', qty: 2, unit: 'pcs', unitPrice: 140, taxRate: 5, discount: 20 },
    ],
  },
  b2bTax: {
    docKind: 'TAX INVOICE',
    paperFormat: 'A4',
    currencyCode: 'INR',
    currencySymbol: '₹',
    taxRegime: 'GST_IGST',
    priceMode: 'EXCLUSIVE',
    roundOffEnabled: true,
    sellerName: 'Malabar Bakehouse & Catering LLP',
    sellerBranch: 'Corporate Catering Division',
    sellerAddress: 'Plot 21, Kakkanad Infopark Rd, Kochi, Kerala 682030',
    sellerPhone: '+91 98461 55440',
    sellerEmail: 'accounts@malabarbake.in',
    sellerTaxLabel: 'GSTIN',
    sellerTaxId: '32AABFM4921K1Z8',
    sellerLicense: 'FSSAI 11321008001421',
    placeOfSupply: 'Karnataka (29)',
    invoiceNo: 'GST-2026-089',
    orderNo: 'PO-BLR-772',
    paymentStatus: 'PARTIALLY PAID',
    paymentMethod: 'NEFT / RTGS',
    amountPaid: 10000,
    buyerName: 'Vertex Tech Solutions Pvt. Ltd.',
    buyerPhone: '+91 80412 39900',
    buyerEmail: 'ap@vertextech.in',
    buyerAddress: 'Indiranagar 100ft Rd, Bengaluru 560038',
    buyerTaxId: '29AAACV9821L1Z2',
    extraDiscount: 500,
    bankDetails: 'Beneficiary: Malabar Bakehouse LLP\nICICI Bank • A/C: 001905012881 • IFSC: ICIC0000019',
    notes: '1. Input Tax Credit eligible under Inter-State IGST.\n2. Balance due within 7 days from invoice date.',
    signatoryName: 'For Malabar Bakehouse LLP',
    footerText: 'Subject to Ernakulam Jurisdiction. Computer generated Tax Invoice.',
    items: [
      { id: 'b1', name: 'Corporate Event Gourmet Lunch Box (Veg/Non-Veg)', hsn: '996334', qty: 45, unit: 'boxes', unitPrice: 420, taxRate: 18, discount: 0 },
      { id: 'b2', name: 'On-Site Filter Coffee & Tea Dispenser Setup', hsn: '996337', qty: 1, unit: 'svc', unitPrice: 3500, taxRate: 18, discount: 0 },
    ],
  },
  dubaiVat: {
    docKind: 'TAX INVOICE',
    paperFormat: 'A4',
    currencyCode: 'AED',
    currencySymbol: 'AED ',
    taxRegime: 'VAT',
    priceMode: 'EXCLUSIVE',
    roundOffEnabled: false,
    sellerName: 'Karak & Co. Specialty Cafe LLC',
    sellerBranch: 'Dubai Marina Walk',
    sellerAddress: 'Shop 12, Marina Promenade, Dubai, United Arab Emirates',
    sellerPhone: '+971 4 555 0198',
    sellerEmail: 'finance@karakcafe.ae',
    sellerTaxLabel: 'TRN',
    sellerTaxId: '100482910400003',
    sellerLicense: 'DED Lic: 882190',
    placeOfSupply: 'Dubai, UAE',
    invoiceNo: 'UAE-2026-412',
    orderNo: 'TBL-07',
    paymentStatus: 'PAID',
    paymentMethod: 'Apple Pay / Card',
    buyerName: 'Al Noor Hospitality Group',
    buyerPhone: '+971 50 982 1104',
    buyerAddress: 'Business Bay, Dubai, UAE',
    buyerTaxId: '100291847500003',
    extraDiscount: 0,
    bankDetails: 'IBAN: AE120260001015829104801 · Emirates NBD',
    notes: 'UAE FTA 5% VAT Tax Invoice compliant with Federal Tax Authority guidelines.',
    signatoryName: 'Authorized Manager',
    footerText: 'Shukran! Thank you for visiting Karak & Co.',
    items: [
      { id: 'd1', name: 'Signature Saffron Karak Tea', hsn: 'BEV-01', qty: 6, unit: 'cups', unitPrice: 12, taxRate: 5, discount: 0 },
      { id: 'd2', name: 'Kunafa Brioche French Toast', hsn: 'FOOD-04', qty: 3, unit: 'pcs', unitPrice: 38, taxRate: 5, discount: 0 },
    ],
  },
  normalGlobal: {
    docKind: 'INVOICE',
    paperFormat: 'A4',
    currencyCode: 'USD',
    currencySymbol: '$',
    taxRegime: 'NONE',
    priceMode: 'EXCLUSIVE',
    roundOffEnabled: false,
    sellerName: 'Brooklyn Brew & Bagel Co.',
    sellerBranch: 'Bedford Ave Roastery',
    sellerAddress: '184 Bedford Ave, Brooklyn, NY 11249, USA',
    sellerPhone: '+1 (718) 555-0142',
    sellerEmail: 'orders@brooklynbrew.co',
    sellerTaxLabel: 'EIN',
    sellerTaxId: '84-2918472',
    sellerLicense: '',
    placeOfSupply: 'New York, USA',
    invoiceNo: 'INV-2026-305',
    orderNo: 'WEB-305',
    paymentStatus: 'UNPAID',
    paymentMethod: 'Card / Stripe / ACH',
    buyerName: 'Northside Design Studio',
    buyerPhone: '+1 (212) 555-0199',
    buyerEmail: 'office@northsidedesign.co',
    buyerAddress: '450 Broadway, New York, NY 10013',
    buyerTaxId: '',
    extraDiscount: 0,
    bankDetails: 'ACH Routing: 021000021 · Account: 482910384 · Pay Online via Link',
    notes: 'Normal commercial invoice (tax-exempt). Payment due within 14 days.',
    signatoryName: 'Billing Department',
    footerText: 'Thank you for supporting independent coffee!',
    items: [
      { id: 'u1', name: 'Cold Brew Party Pitcher (96 oz)', hsn: 'CB-96', qty: 3, unit: 'pcs', unitPrice: 28, taxRate: 0, discount: 0 },
      { id: 'u2', name: 'Assorted Artisan Bagel Box (Dozen)', hsn: 'BG-12', qty: 2, unit: 'box', unitPrice: 34, taxRate: 0, discount: 5 },
    ],
  },
};

function createInitialState(): InvoiceToolState {
  const base = PRESETS.restaurantGst;
  return {
    docKind: base.docKind || 'TAX INVOICE',
    paperFormat: base.paperFormat || 'A4',
    accentHex: '#EA6310',
    logoDataUrl: null,
    currencyCode: base.currencyCode || 'INR',
    currencySymbol: base.currencySymbol || '₹',
    taxRegime: base.taxRegime || 'GST_SPLIT',
    priceMode: base.priceMode || 'EXCLUSIVE',
    roundOffEnabled: true,

    sellerName: base.sellerName || '',
    sellerBranch: base.sellerBranch || '',
    sellerAddress: base.sellerAddress || '',
    sellerPhone: base.sellerPhone || '',
    sellerEmail: base.sellerEmail || '',
    sellerTaxLabel: base.sellerTaxLabel || 'GSTIN',
    sellerTaxId: base.sellerTaxId || '',
    sellerLicense: base.sellerLicense || '',

    invoiceNo: base.invoiceNo || 'INV-2026-001',
    orderNo: base.orderNo || 'ORD-001',
    invoiceDate: todayIso(),
    dueDate: todayIso(),
    placeOfSupply: base.placeOfSupply || '',
    paymentStatus: base.paymentStatus || 'PAID',
    paymentMethod: base.paymentMethod || 'UPI',
    amountPaid: 0,

    buyerName: base.buyerName || '',
    buyerPhone: base.buyerPhone || '',
    buyerEmail: base.buyerEmail || '',
    buyerAddress: base.buyerAddress || '',
    buyerTaxId: base.buyerTaxId || '',

    items: (base.items || []).map((it) => ({ ...it })),
    extraDiscount: base.extraDiscount || 0,
    bankDetails: base.bankDetails || '',
    notes: base.notes || '',
    signatoryName: base.signatoryName || '',
    footerText: base.footerText || '',
  };
}

export default function InvoiceGeneratorTool() {
  const [state, setState] = useState<InvoiceToolState>(createInitialState);
  const [downloading, setDownloading] = useState(false);
  const [lastSavedFile, setLastSavedFile] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totals = useMemo(() => computeInvoiceTotals(state), [state]);

  const applyPreset = (key: keyof typeof PRESETS) => {
    const p = PRESETS[key];
    setState((prev) => ({
      ...prev,
      ...p,
      items: (p.items || []).map((it) => ({ ...it, id: makeItemId() })),
    }));
    setLastSavedFile(null);
    setErrorMsg(null);
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Please choose a logo image under 2 MB (PNG or JPG).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setState((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
        setErrorMsg(null);
      }
    };
    reader.onerror = () => setErrorMsg('Could not read the uploaded logo file.');
    reader.readAsDataURL(file);
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addItem = () => {
    setState((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: makeItemId(),
          name: 'Specialty Item',
          hsn: '',
          qty: 1,
          unit: 'pcs',
          unitPrice: 100,
          taxRate: prev.taxRegime === 'NONE' ? 0 : 5,
          discount: 0,
        },
      ],
    }));
  };

  const removeItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((item) => item.id !== id) : prev.items,
    }));
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    setErrorMsg(null);
    try {
      const savedName = await exportInvoicePdf(state);
      setLastSavedFile(savedName);
      trackEvent('invoice_pdf_downloaded', {
        currency: state.currencyCode,
        format: state.paperFormat,
        tax_regime: state.taxRegime,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'PDF generation failed. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    trackEvent('invoice_printed', { currency: state.currencyCode, format: state.paperFormat });
    window.print();
  };

  const statusBadgeClass =
    state.paymentStatus === 'PAID'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-400'
      : state.paymentStatus === 'PARTIALLY PAID'
        ? 'bg-amber-50 text-amber-700 border-amber-400'
        : 'bg-red-50 text-red-700 border-red-400';

  return (
    <div className="space-y-6">
      {/* Quick International Templates Bar */}
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">Load Preset:</span>
          <button
            type="button"
            onClick={() => applyPreset('restaurantGst')}
            className="px-3 py-1.5 text-xs font-bold rounded-full bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition cursor-pointer"
          >
            Cafe GST Bill (India)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('b2bTax')}
            className="px-3 py-1.5 text-xs font-bold rounded-full bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200 transition cursor-pointer"
          >
            B2B Corporate GST (IGST)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('dubaiVat')}
            className="px-3 py-1.5 text-xs font-bold rounded-full bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200 transition cursor-pointer"
          >
            Dubai 5% VAT Invoice
          </button>
          <button
            type="button"
            onClick={() => applyPreset('normalGlobal')}
            className="px-3 py-1.5 text-xs font-bold rounded-full bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200 transition cursor-pointer"
          >
            Normal Commercial Invoice (US / UK)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Invoice
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white shadow-sm cursor-pointer"
          >
            {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            Download Real PDF
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="no-print p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {lastSavedFile && (
        <div className="no-print p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Downloaded <code>{lastSavedFile}</code> successfully!
          </span>
          <a
            href="/#pricing"
            onClick={() => trackEvent('cta_pricing_click', { location: 'invoice_tool_cta' })}
            className="text-orange-700 underline inline-flex items-center gap-1"
          >
            Automate every order receipt in CafeQR POS <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* Main Split Editor + Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Full Invoice Customization Form */}
        <div className="no-print xl:col-span-6 space-y-5">
          {/* 1. Document Type, Format, Logo & Currency */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-orange-600" /> 1. Format, Logo &amp; Tax Standard
              </h2>
              <div className="flex items-center gap-1.5">
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Set accent color ${hex}`}
                    onClick={() => setState((prev) => ({ ...prev, accentHex: hex }))}
                    className={`w-5 h-5 rounded-full border cursor-pointer ${state.accentHex === hex ? 'ring-2 ring-offset-1 ring-slate-900' : 'border-slate-300'}`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom brand color"
                  value={state.accentHex}
                  onChange={(e) => setState((prev) => ({ ...prev, accentHex: e.target.value }))}
                  className="w-6 h-6 p-0 border-0 bg-transparent cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Document Header Type
                <select
                  value={state.docKind}
                  onChange={(e) => setState((prev) => ({ ...prev, docKind: e.target.value as DocumentKind }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                >
                  <option value="TAX INVOICE">TAX INVOICE (GST / VAT)</option>
                  <option value="INVOICE">INVOICE (Normal / Standard)</option>
                  <option value="BILL OF SUPPLY">BILL OF SUPPLY</option>
                  <option value="PROFORMA INVOICE">PROFORMA INVOICE</option>
                </select>
              </label>

              <label className="grid gap-1 text-xs font-bold text-slate-700">
                PDF Paper Format
                <select
                  value={state.paperFormat}
                  onChange={(e) => setState((prev) => ({ ...prev, paperFormat: e.target.value as PaperFormat }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                >
                  <option value="A4">Standard A4 Invoice PDF</option>
                  <option value="THERMAL_80MM">80mm Thermal POS Receipt PDF</option>
                </select>
              </label>

              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Currency
                <select
                  value={state.currencyCode}
                  onChange={(e) => {
                    const found = CURRENCIES.find((c) => c.code === e.target.value);
                    if (found) {
                      setState((prev) => ({ ...prev, currencyCode: found.code, currencySymbol: found.symbol }));
                    }
                  }}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Tax Regime
                <select
                  value={state.taxRegime}
                  onChange={(e) => {
                    const regime = e.target.value as TaxRegime;
                    setState((prev) => ({
                      ...prev,
                      taxRegime: regime,
                      docKind: regime === 'NONE' && prev.docKind === 'TAX INVOICE' ? 'INVOICE' : prev.docKind,
                    }));
                  }}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                >
                  <option value="GST_SPLIT">India GST (CGST + SGST Split)</option>
                  <option value="GST_IGST">India Inter-State GST (IGST)</option>
                  <option value="VAT">UAE / UK / KSA / EU VAT</option>
                  <option value="SALES_TAX">US / Regional Sales Tax</option>
                  <option value="NONE">No Tax (Normal Invoice)</option>
                </select>
              </label>

              {state.taxRegime !== 'NONE' && (
                <label className="grid gap-1 text-xs font-bold text-slate-700">
                  Tax Pricing Mode
                  <select
                    value={state.priceMode}
                    onChange={(e) => setState((prev) => ({ ...prev, priceMode: e.target.value as PriceMode }))}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                  >
                    <option value="EXCLUSIVE">Tax Exclusive (Add Tax on Top)</option>
                    <option value="INCLUSIVE">Tax Inclusive (Rate Includes Tax)</option>
                  </select>
                </label>
              )}

              <div className="grid gap-1 text-xs font-bold text-slate-700">
                Business Logo (PNG / JPG)
                <div className="flex items-center gap-2">
                  <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-dashed border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-orange-600" />
                    {state.logoDataUrl ? 'Replace Logo' : 'Upload Logo'}
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  {state.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, logoDataUrl: null }))}
                      className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 cursor-pointer"
                      aria-label="Remove logo"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Seller & Buyer Details */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">
              2. Seller (&quot;From&quot;) &amp; Buyer (&quot;Bill To&quot;)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Your Business Legal Name
                <input
                  type="text"
                  value={state.sellerName}
                  onChange={(e) => setState((prev) => ({ ...prev, sellerName: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Branch / Trade Name
                <input
                  type="text"
                  value={state.sellerBranch}
                  onChange={(e) => setState((prev) => ({ ...prev, sellerBranch: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700 sm:col-span-2">
                Business Full Address
                <input
                  type="text"
                  value={state.sellerAddress}
                  onChange={(e) => setState((prev) => ({ ...prev, sellerAddress: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Seller Tax ID ({state.sellerTaxLabel})
                <input
                  type="text"
                  value={state.sellerTaxId}
                  onChange={(e) => setState((prev) => ({ ...prev, sellerTaxId: e.target.value }))}
                  placeholder="GSTIN / TRN / VAT No."
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                FSSAI / Business License (Optional)
                <input
                  type="text"
                  value={state.sellerLicense}
                  onChange={(e) => setState((prev) => ({ ...prev, sellerLicense: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Seller Phone
                <input
                  type="text"
                  value={state.sellerPhone}
                  onChange={(e) => setState((prev) => ({ ...prev, sellerPhone: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Seller Email
                <input
                  type="email"
                  value={state.sellerEmail}
                  onChange={(e) => setState((prev) => ({ ...prev, sellerEmail: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
            </div>

            <div className="border-t border-slate-100 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Client / Customer Name (Bill To)
                <input
                  type="text"
                  value={state.buyerName}
                  onChange={(e) => setState((prev) => ({ ...prev, buyerName: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Buyer Tax ID (Customer GSTIN / VAT)
                <input
                  type="text"
                  value={state.buyerTaxId}
                  onChange={(e) => setState((prev) => ({ ...prev, buyerTaxId: e.target.value }))}
                  placeholder="Optional for B2C / Required B2B"
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Buyer Phone
                <input
                  type="text"
                  value={state.buyerPhone}
                  onChange={(e) => setState((prev) => ({ ...prev, buyerPhone: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Buyer Address / Place of Supply
                <input
                  type="text"
                  value={state.buyerAddress}
                  onChange={(e) => setState((prev) => ({ ...prev, buyerAddress: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
            </div>
          </section>

          {/* 3. Invoice Metadata & Payment */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">
              3. Invoice Numbers, Dates &amp; Status
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Invoice Number
                <input
                  type="text"
                  value={state.invoiceNo}
                  onChange={(e) => setState((prev) => ({ ...prev, invoiceNo: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Order / PO Ref
                <input
                  type="text"
                  value={state.orderNo}
                  onChange={(e) => setState((prev) => ({ ...prev, orderNo: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Place of Supply
                <input
                  type="text"
                  value={state.placeOfSupply}
                  onChange={(e) => setState((prev) => ({ ...prev, placeOfSupply: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Invoice Date
                <input
                  type="date"
                  value={state.invoiceDate}
                  onChange={(e) => setState((prev) => ({ ...prev, invoiceDate: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Due Date
                <input
                  type="date"
                  value={state.dueDate}
                  onChange={(e) => setState((prev) => ({ ...prev, dueDate: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Payment Status
                <select
                  value={state.paymentStatus}
                  onChange={(e) => setState((prev) => ({ ...prev, paymentStatus: e.target.value as PaymentStatus }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold bg-white"
                >
                  <option value="PAID">PAID</option>
                  <option value="PARTIALLY PAID">PARTIALLY PAID</option>
                  <option value="UNPAID">UNPAID</option>
                </select>
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Payment Method
                <input
                  type="text"
                  value={state.paymentMethod}
                  onChange={(e) => setState((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              {state.paymentStatus === 'PARTIALLY PAID' && (
                <label className="grid gap-1 text-xs font-bold text-slate-700">
                  Amount Paid ({state.currencyCode})
                  <input
                    type="number"
                    min="0"
                    value={state.amountPaid}
                    onChange={(e) => setState((prev) => ({ ...prev, amountPaid: Number(e.target.value) || 0 }))}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold"
                  />
                </label>
              )}
            </div>
          </section>

          {/* 4. Line Items Builder */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                4. Line Items, HSN/SAC &amp; Tax Rates
              </h2>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            <div className="space-y-3">
              {state.items.map((item, idx) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-500 uppercase">Item #{idx + 1}</span>
                    {state.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label={`Remove item ${idx + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      placeholder="Item or service description"
                      className="sm:col-span-3 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={item.hsn}
                      onChange={(e) => updateItem(item.id, { hsn: e.target.value })}
                      placeholder="HSN / SAC"
                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    <label className="grid gap-0.5 text-[10px] font-bold text-slate-500">
                      Qty
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.qty}
                        onChange={(e) => updateItem(item.id, { qty: Number(e.target.value) || 0 })}
                        className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900"
                      />
                    </label>
                    <label className="grid gap-0.5 text-[10px] font-bold text-slate-500">
                      Unit
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                        placeholder="pcs"
                        className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                      />
                    </label>
                    <label className="grid gap-0.5 text-[10px] font-bold text-slate-500">
                      Unit Rate
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.id, { unitPrice: Number(e.target.value) || 0 })}
                        className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900"
                      />
                    </label>
                    <label className="grid gap-0.5 text-[10px] font-bold text-slate-500">
                      Tax %
                      <input
                        type="number"
                        min="0"
                        max="50"
                        step="0.5"
                        disabled={state.taxRegime === 'NONE'}
                        value={state.taxRegime === 'NONE' ? 0 : item.taxRate}
                        onChange={(e) => updateItem(item.id, { taxRate: Number(e.target.value) || 0 })}
                        className="px-2.5 py-1.5 bg-white disabled:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900"
                      />
                    </label>
                    <label className="grid gap-0.5 text-[10px] font-bold text-slate-500">
                      Line Disc
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.discount}
                        onChange={(e) => updateItem(item.id, { discount: Number(e.target.value) || 0 })}
                        className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Extra Discounts, Bank/UPI, Terms & Signature */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">
              5. Discounts, Bank / UPI, Notes &amp; Signatory
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Additional Invoice Discount
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={state.extraDiscount}
                  onChange={(e) => setState((prev) => ({ ...prev, extraDiscount: Number(e.target.value) || 0 }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.roundOffEnabled}
                  onChange={(e) => setState((prev) => ({ ...prev, roundOffEnabled: e.target.checked }))}
                  className="w-4 h-4 accent-orange-600"
                />
                Auto Round-Off Grand Total
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700 sm:col-span-2">
                Bank / UPI Payment Instructions
                <textarea
                  rows={2}
                  value={state.bankDetails}
                  onChange={(e) => setState((prev) => ({ ...prev, bankDetails: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700 sm:col-span-2">
                Notes / Legal Terms &amp; Conditions
                <textarea
                  rows={2}
                  value={state.notes}
                  onChange={(e) => setState((prev) => ({ ...prev, notes: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Authorized Signatory Label
                <input
                  type="text"
                  value={state.signatoryName}
                  onChange={(e) => setState((prev) => ({ ...prev, signatoryName: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-bold text-slate-700">
                Footer Message
                <input
                  type="text"
                  value={state.footerText}
                  onChange={(e) => setState((prev) => ({ ...prev, footerText: e.target.value }))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Right: Sticky Live Document Preview matching jsPDF Output */}
        <div className="xl:col-span-6 xl:sticky xl:top-20 space-y-4">
          <div
            id="invoice-print-area"
            className={`bg-white border border-slate-200 rounded-2xl shadow-lg mx-auto overflow-hidden ${
              state.paperFormat === 'THERMAL_80MM' ? 'max-w-[360px] p-5 font-mono text-xs' : 'p-6 sm:p-8'
            }`}
          >
            {state.paperFormat === 'THERMAL_80MM' ? (
              <div className="space-y-3 text-slate-900">
                <div className="text-center border-b border-dashed border-slate-300 pb-3 space-y-1">
                  {state.logoDataUrl && (
                    <img src={state.logoDataUrl} alt="Business Logo" className="w-12 h-12 object-contain mx-auto mb-1 rounded" />
                  )}
                  <div className="text-sm font-extrabold uppercase">{state.sellerName}</div>
                  {state.sellerAddress && <div className="text-[11px] text-slate-500">{state.sellerAddress}</div>}
                  {state.sellerTaxId && (
                    <div className="text-[11px] font-bold text-slate-700">
                      {state.sellerTaxLabel}: {state.sellerTaxId}
                    </div>
                  )}
                  <div className="text-[11px] font-bold pt-1">{state.docKind} • {state.invoiceNo}</div>
                  <div className="text-[10px] text-slate-500">Date: {state.invoiceDate}</div>
                </div>

                <div className="border-b border-dashed border-slate-300 pb-2 space-y-1">
                  <div className="flex justify-between font-bold text-[11px] text-slate-500">
                    <span>ITEM</span>
                    <span>AMOUNT</span>
                  </div>
                  {totals.lines.map((l) => (
                    <div key={l.item.id} className="flex justify-between gap-2 text-[11px]">
                      <span>{l.item.qty}x {l.item.name}</span>
                      <span className="font-bold shrink-0">{formatMoney(l.lineTotal, state.currencySymbol)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>{formatMoney(totals.taxableSubtotal, state.currencySymbol)}</span>
                  </div>
                  {totals.taxSplits.map((sp) => (
                    <div key={sp.label} className="flex justify-between text-slate-600">
                      <span>{sp.label}</span>
                      <span>{formatMoney(sp.amount, state.currencySymbol)}</span>
                    </div>
                  ))}
                  {totals.extraDiscount > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Discount</span>
                      <span>-{formatMoney(totals.extraDiscount, state.currencySymbol)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-extrabold border-t-2 border-slate-900 pt-1.5" style={{ color: state.accentHex }}>
                    <span>GRAND TOTAL</span>
                    <span>{formatMoney(totals.grandTotal, state.currencySymbol)}</span>
                  </div>
                </div>

                <div className="text-center pt-2 border-t border-dashed border-slate-300 space-y-1">
                  <div className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                    {state.paymentStatus} VIA {state.paymentMethod}
                  </div>
                  <div className="text-[10px] italic text-slate-500">{state.footerText}</div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 text-slate-900">
                {/* Header matching CafeQR invoicePdf.js */}
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div className="flex items-start gap-3.5 max-w-md">
                    {state.logoDataUrl && (
                      <img src={state.logoDataUrl} alt="Business Logo" className="w-14 h-14 object-contain rounded-lg border border-slate-100 shrink-0" />
                    )}
                    <div className="space-y-0.5 text-xs text-slate-600">
                      <h3 className="text-base font-extrabold text-slate-900">{state.sellerName || 'Business Name'}</h3>
                      {state.sellerBranch && <div className="font-bold text-slate-700">{state.sellerBranch}</div>}
                      {state.sellerAddress && <div>{state.sellerAddress}</div>}
                      {(state.sellerPhone || state.sellerEmail) && (
                        <div>{[state.sellerPhone, state.sellerEmail].filter(Boolean).join('  |  ')}</div>
                      )}
                      {(state.sellerTaxId || state.sellerLicense) && (
                        <div className="font-semibold text-slate-700">
                          {[
                            state.sellerTaxId ? `${state.sellerTaxLabel}: ${state.sellerTaxId}` : '',
                            state.sellerLicense ? `Lic: ${state.sellerLicense}` : '',
                          ]
                            .filter(Boolean)
                            .join('  |  ')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right space-y-1.5 ml-auto">
                    <div className="text-xl font-black tracking-tight text-slate-900">{state.docKind}</div>
                    <span className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded border ${statusBadgeClass}`}>
                      {state.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Meta Card with Left Brand Accent */}
                <div className="relative rounded-xl border border-slate-200 bg-slate-50/80 overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                  <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: state.accentHex }} />
                  <div className="sm:col-span-5 p-3.5 pl-4 grid grid-cols-2 gap-2.5 border-b sm:border-b-0 sm:border-r border-slate-200 text-xs">
                    <div>
                      <div className="text-[10px] font-extrabold text-slate-400">INVOICE NO</div>
                      <div className="font-bold text-slate-900">{state.invoiceNo || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-extrabold text-slate-400">ORDER / REF</div>
                      <div className="font-bold text-slate-900">{state.orderNo || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-extrabold text-slate-400">DATE</div>
                      <div className="text-slate-800">{state.invoiceDate}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-extrabold text-slate-400">DUE DATE</div>
                      <div className="text-slate-800">{state.dueDate || '—'}</div>
                    </div>
                  </div>

                  <div className="sm:col-span-7 p-3.5 text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold text-slate-400">BILL TO / CUSTOMER</span>
                      {state.placeOfSupply && (
                        <span className="text-[10px] text-slate-500">Supply: {state.placeOfSupply}</span>
                      )}
                    </div>
                    <div className="font-bold text-sm text-slate-900">{state.buyerName || 'Walk-In Customer'}</div>
                    {(state.buyerPhone || state.buyerEmail) && (
                      <div className="text-slate-600">{[state.buyerPhone, state.buyerEmail].filter(Boolean).join(' • ')}</div>
                    )}
                    {state.buyerAddress && <div className="text-slate-600">{state.buyerAddress}</div>}
                    {state.buyerTaxId && (
                      <div className="font-bold" style={{ color: state.accentHex }}>
                        Tax ID: {state.buyerTaxId}
                      </div>
                    )}
                  </div>
                </div>

                {/* Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="text-[11px] font-bold text-slate-500" style={{ borderBottom: `2px solid ${state.accentHex}` }}>
                        <th className="py-2 pr-2">#</th>
                        <th className="py-2 pr-2">Item / Description</th>
                        <th className="py-2 px-2 text-center">Qty</th>
                        <th className="py-2 px-2 text-right">Rate</th>
                        <th className="py-2 px-2 text-center">Tax</th>
                        <th className="py-2 pl-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {totals.lines.map((l, i) => (
                        <tr key={l.item.id} className="border-b border-slate-100">
                          <td className="py-2.5 pr-2 text-slate-500">{i + 1}</td>
                          <td className="py-2.5 pr-2">
                            <div className="font-semibold text-slate-900">{l.item.name}</div>
                            {l.item.hsn && <div className="text-[10px] text-slate-400">HSN/SAC: {l.item.hsn}</div>}
                          </td>
                          <td className="py-2.5 px-2 text-center text-slate-700">
                            {l.item.qty} {l.item.unit}
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-700">{formatMoney(l.item.unitPrice, state.currencySymbol)}</td>
                          <td className="py-2.5 px-2 text-center text-slate-600">
                            {state.taxRegime === 'NONE' || l.item.taxRate <= 0 ? '—' : `${l.item.taxRate}%`}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-bold text-slate-900">
                            {formatMoney(l.lineTotal, state.currencySymbol)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Settlement & Financial Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 pt-2">
                  <div className="sm:col-span-7 space-y-2.5 text-xs">
                    <div>
                      <div className="text-[10px] font-extrabold text-slate-400">PAYMENT METHOD</div>
                      <div className="font-semibold text-slate-800">{state.paymentMethod}</div>
                    </div>
                    {state.bankDetails.trim() && (
                      <div>
                        <div className="text-[10px] font-extrabold text-slate-400">BANK / UPI DETAILS</div>
                        <div className="text-slate-600 whitespace-pre-line">{state.bankDetails}</div>
                      </div>
                    )}
                    {state.notes.trim() && (
                      <div>
                        <div className="text-[10px] font-extrabold text-slate-400">NOTES &amp; TERMS</div>
                        <div className="text-slate-600 whitespace-pre-line">{state.notes}</div>
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-5 space-y-1.5 text-xs pt-2" style={{ borderTop: `1.5px solid ${state.accentHex}` }}>
                    {totals.itemDiscountTotal > 0.001 && (
                      <div className="flex justify-between text-slate-500">
                        <span>Item Discounts</span>
                        <span>-{formatMoney(totals.itemDiscountTotal, state.currencySymbol)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>Taxable Subtotal</span>
                      <span>{formatMoney(totals.taxableSubtotal, state.currencySymbol)}</span>
                    </div>
                    {totals.taxSplits.map((sp) => (
                      <div key={sp.label} className="flex justify-between text-slate-600">
                        <span>{sp.label}</span>
                        <span>{formatMoney(sp.amount, state.currencySymbol)}</span>
                      </div>
                    ))}
                    {totals.extraDiscount > 0.001 && (
                      <div className="flex justify-between text-slate-600">
                        <span>Additional Discount</span>
                        <span>-{formatMoney(totals.extraDiscount, state.currencySymbol)}</span>
                      </div>
                    )}
                    {Math.abs(totals.roundOff) > 0.001 && (
                      <div className="flex justify-between text-slate-500">
                        <span>Round Off</span>
                        <span>{formatMoney(totals.roundOff, state.currencySymbol)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-black text-sm pt-2 mt-1" style={{ borderTop: `2px solid ${state.accentHex}`, color: state.accentHex }}>
                      <span>GRAND TOTAL</span>
                      <span>{formatMoney(totals.grandTotal, state.currencySymbol)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Paid Amount</span>
                      <span>{formatMoney(totals.paidAmount, state.currencySymbol)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>Balance Due</span>
                      <span>{formatMoney(totals.balanceDue, state.currencySymbol)}</span>
                    </div>
                    {state.signatoryName.trim() && (
                      <div className="pt-6 text-right text-[11px] text-slate-500 border-t border-slate-200 mt-4">
                        {state.signatoryName}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Strip */}
                <div className="text-center pt-3 border-t text-xs text-slate-500 italic" style={{ borderColor: state.accentHex }}>
                  {state.footerText || 'Thank you for your business!'}
                </div>
              </div>
            )}
          </div>

          <div className="no-print flex flex-wrap gap-3 items-center justify-between bg-slate-900 text-white rounded-2xl p-4">
            <div className="space-y-0.5">
              <div className="text-xs font-extrabold text-orange-400 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> CafeQR Auto-Billing Upgrade
              </div>
              <div className="text-xs text-slate-300">
                Stop making manual invoices. Print GST/VAT receipts &amp; PDFs automatically on every sale ($32/yr).
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" /> Download PDF Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
