import { useEffect, useState, useSyncExternalStore } from 'react';
import Lenis from '@studio-freight/lenis';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  Users2,
  Wifi,
  MapPin,
  ShoppingBag,
  Smartphone,
  Printer,
  BarChart3,
  UtensilsCrossed,
  Truck,
  Check,
  Star,
  Shield,
  Banknote,
  QrCode,
  CreditCard,
  RotateCcw,
  Loader2,
  Package,
  Settings2,
  Receipt,
  BatteryMedium,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';
import CheckoutModal from './components/CheckoutModal';
import FAQ from './components/FAQ';
import Terms from './pages/Terms';
import GoogleReviewsSection from './components/GoogleReviewsSection';
import ContactDemoSection from './components/ContactDemoSection';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import SiteFooter from './components/SiteFooter';
import { initAnalytics, trackEvent } from './utils/analytics';
import { USD_PLAN_PRICES, isIndiaBrowserTimezone } from './data/countries';

// ── Pricing Plans ─────────────────────────────────────────────────────────────

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  printer?: string;
  printerSize?: string;
  badge?: string;
  bestFor: string;
  features: string[];
  highlight?: boolean;
}

const pricingPlans: PricingPlan[] = [
  {
    id: 'STARTER',
    name: 'Starter Kit',
    price: 4999,
    originalPrice: 5998,
    printer: '58mm Bluetooth + LAN / USB Printer',
    printerSize: '2-inch',
    bestFor: 'Tea shops, juice stalls, food carts',
    features: [
      'Portable 58mm Bluetooth + LAN / USB Printer',
      '1-yr Base Plan (Billing, QR Menu & Delivery)',
      'Free menu setup & onboarding',
      'Year 2+ renewal just ₹999/year',
      'Pay-only-for-what-you-need add-ons',
    ],
  },
  {
    id: 'PRO',
    name: 'Pro Kit',
    price: 7999,
    originalPrice: 8898,
    printer: '80mm Bluetooth + LAN / USB Printer',
    printerSize: '3-inch',
    badge: 'MOST POPULAR',
    bestFor: 'Restaurants, cafes, bakeries, grocery stores',
    highlight: true,
    features: [
      'Professional 80mm Bluetooth + LAN / USB Printer',
      '1-yr Base Plan (Billing, QR Menu & Delivery)',
      'Free menu setup & onboarding',
      'Year 2+ renewal just ₹999/year',
      'Priority support & bolt-on modules',
    ],
  },
  {
    id: 'SOFTWARE_ONLY',
    name: 'Software Only',
    price: 2499,
    bestFor: 'Already have a printer or phone/PC?',
    features: [
      '1-yr Base Plan (Billing, QR Menu & Delivery)',
      'Advanced Billing & Digital Menus',
      'Free menu setup & onboarding',
      'Year 2+ renewal just ₹999/year',
      'Pay-only-for-what-you-need add-ons',
    ],
  },
];

// ── Features Grid ─────────────────────────────────────────────────────────────

const features = [
  { icon: Smartphone, title: 'Works on Any Device', desc: 'Android tablets, phones, or desktop browsers — your POS runs everywhere.', color: 'bg-blue-50 text-blue-600 border-blue-100/50' },
  { icon: Printer, title: 'Thermal Printing (BT / LAN / USB)', desc: 'Print receipts instantly via Bluetooth, LAN, or USB thermal printers.', color: 'bg-emerald-50 text-emerald-600 border-emerald-100/50' },
  { icon: BarChart3, title: 'Sales & Reports', desc: 'Daily, weekly, monthly sales analytics with export to Excel.', color: 'bg-violet-50 text-violet-600 border-violet-100/50' },
  { icon: UtensilsCrossed, title: 'Kitchen Display (KOT)', desc: 'Orders go straight to the kitchen screen — no more paper tickets.', color: 'bg-rose-50 text-rose-600 border-rose-100/50' },
  { icon: Truck, title: 'Online Delivery', desc: 'Accept delivery orders with your own branded customer website.', color: 'bg-amber-50 text-amber-600 border-amber-100/50' },
  { icon: Users2, title: 'Multi-Branch & Staff', desc: 'Manage multiple outlets, roles, and permissions from one dashboard.', color: 'bg-indigo-50 text-indigo-600 border-indigo-100/50' },
];

// ── POS Login URL (Environment-Aware) ──────────────────────────────────────────

const getPosLoginUrl = (): string => {
  if (typeof window !== 'undefined') {
    const envUrl = import.meta.env?.VITE_POS_LOGIN_URL;
    if (envUrl) return envUrl;
    const hostname = window.location.hostname.toLowerCase();
    if (hostname.includes('test') || hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'https://cafe-test-qr-frontend.vercel.app/login';
    }
    return 'https://pos.cafeqr.in/login/';
  }
  return 'https://pos.cafeqr.in/login/';
};

const getBackendApiUrl = (): string => {
  if (typeof window !== 'undefined') {
    const envUrl = import.meta.env?.VITE_BACKEND_API_URL;
    if (envUrl) return envUrl;
    const hostname = window.location.hostname.toLowerCase();
    if (hostname.includes('test') || hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'https://test-api.cafeqr.in';
    }
    return 'https://app.cafeqr.in';
  }
  return 'https://app.cafeqr.in';
};

const emptySubscribe = () => () => {};

function subscribeRoute(callback: () => void) {
  window.addEventListener('hashchange', callback);
  window.addEventListener('popstate', callback);
  return () => {
    window.removeEventListener('hashchange', callback);
    window.removeEventListener('popstate', callback);
  };
}

function getRouteSnapshot(): 'home' | 'terms' {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  return hash === '#terms' || path === '/terms' ? 'terms' : 'home';
}

function getPayPlanFromSearch(): PricingPlan | null {
  if (typeof window === 'undefined') return null;
  const payParam = new URLSearchParams(window.location.search).get('pay')?.trim().toUpperCase();
  if (!payParam) return null;
  return pricingPlans.find((p) => p.id === payParam) ?? null;
}

function App() {
  const currentView = useSyncExternalStore(subscribeRoute, getRouteSnapshot, () => 'home');
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const posLoginUrl = isClient ? getPosLoginUrl() : 'https://pos.cafeqr.in/login/';
  const backendApiUrl = isClient ? getBackendApiUrl() : 'https://app.cafeqr.in';
  const [activeApp, setActiveApp] = useState<'pos' | 'delivery'>('pos');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCheckoutPlan, setSelectedCheckoutPlan] = useState<PricingPlan | null | undefined>(undefined);
  const checkoutPlan = selectedCheckoutPlan !== undefined ? selectedCheckoutPlan : (isClient ? getPayPlanFromSearch() : null);
  const [billingCurrencyOverride, setBillingCurrencyOverride] = useState<'INR' | 'USD' | null>(null);
  const billingCurrency: 'INR' | 'USD' = billingCurrencyOverride ?? (isClient && !isIndiaBrowserTimezone() ? 'USD' : 'INR');

  // POS V2 Settle Order & Print Simulation State
  const [showSettleModal, setShowSettleModal] = useState<boolean>(false);
  const [settleMethod, setSettleMethod] = useState<'CASH' | 'UPI' | 'CARD'>('UPI');
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [receiptEjected, setReceiptEjected] = useState<boolean>(false);

  const handleSettleOrder = () => {
    trackEvent('sandbox_settle_order', { method: settleMethod });
    setIsPrinting(true);
    setTimeout(() => {
      setIsPrinting(false);
      setShowSettleModal(false);
      setReceiptEjected(true);
    }, 550);
  };

  const resetSimulator = () => {
    setShowSettleModal(false);
    setReceiptEjected(false);
    setIsPrinting(false);
    setSettleMethod('UPI');
  };

  useEffect(() => {
    initAnalytics();
    const deepLinkPlan = getPayPlanFromSearch();
    if (deepLinkPlan) {
      const initialCurrency = isIndiaBrowserTimezone() ? 'INR' : 'USD';
      const activePrice = initialCurrency === 'USD'
        ? (USD_PLAN_PRICES[deepLinkPlan.id]?.price ?? deepLinkPlan.price)
        : deepLinkPlan.price;
      trackEvent('pricing_plan_selected', {
        plan_id: deepLinkPlan.id,
        price: activePrice,
        currency: initialCurrency,
        source: 'deep_link',
      });
    }
  }, []);

  // Initialize Lenis Smooth Scroll
  useEffect(() => {
    if (currentView !== 'home') return;
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
    });

    if (checkoutPlan) {
      lenis.stop();
    } else {
      lenis.start();
    }

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);
    return () => { lenis.destroy(); };
  }, [currentView, checkoutPlan]);

  if (currentView === 'terms') {
    return (
      <Terms
        onBack={() => {
          if (window.location.pathname.toLowerCase() === '/terms') {
            window.history.pushState(null, '', '/');
            window.dispatchEvent(new PopStateEvent('popstate'));
          } else {
            window.location.hash = '';
          }
          window.scrollTo(0, 0);
        }}
        posLoginUrl={posLoginUrl}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-zinc-50 text-zinc-900 overflow-hidden font-sans">

      {/* Navigation */}
      <nav className="sticky top-0 left-0 right-0 z-50 bg-white/75 backdrop-blur-2xl border-b border-white/40 shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
        <div className="flex justify-between items-center p-4 lg:px-8">
          <div className="flex items-center gap-2">
            <picture>
              <source srcSet="/logo-sm.webp" type="image/webp" />
              <img src="/logo.png" alt="CafeQR POS & ERP Logo" width={36} height={36} className="w-9 h-9 object-contain rounded-md" />
            </picture>
            <div className="flex flex-col leading-none text-left">
              <span className="text-[20px] font-extrabold tracking-[-0.03em] text-[#0F172A]">CafeQR</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C2410C] mt-[2px]">
                POS &amp; ERP
              </span>
            </div>
          </div>

          {/* Desktop Navigation Anchors */}
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-zinc-600">
            <a href="#how-it-works" className="hover:text-primary transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#reviews" className="hover:text-primary transition-colors">Reviews</a>
            <a href="#faq" className="hover:text-primary transition-colors">FAQ</a>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            <a
              href="#contact-demo"
              onClick={() => trackEvent('cta_demo_click', { location: 'navbar' })}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-zinc-900 bg-zinc-100 hover:bg-zinc-200/90 rounded-full border border-zinc-200 transition-colors"
            >
              Request Demo
            </a>
            <a
              href={posLoginUrl}
              onClick={() => trackEvent('pos_login_click', { location: 'navbar' })}
              className="px-4 sm:px-6 py-2 sm:py-2.5 bg-zinc-900/90 backdrop-blur-md text-white rounded-full font-semibold hover:bg-zinc-800 transition-colors shadow-lg text-xs sm:text-sm"
            >
              POS Login
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-full bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/80 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-zinc-200/70 bg-white/95 backdrop-blur-xl px-4 py-3 flex flex-col gap-1 text-sm font-semibold text-zinc-700 shadow-lg">
            {[
              { label: 'How It Works', href: '#how-it-works' },
              { label: 'Pricing', href: '#pricing' },
              { label: 'Features', href: '#features' },
              { label: 'Reviews', href: '#reviews' },
              { label: 'FAQ', href: '#faq' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl hover:bg-orange-50 hover:text-primary transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact-demo"
              onClick={() => {
                setMobileMenuOpen(false);
                trackEvent('cta_demo_click', { location: 'mobile_menu' });
              }}
              className="mt-2 py-2.5 text-center rounded-xl bg-[#EA580C] hover:bg-primary text-white font-bold shadow-sm transition-colors"
            >
              Request Free Live Demo
            </a>
          </div>
        )}
      </nav>

      {/* ── Main Content ───────────────────────────────────────────── */}
      <main>

      {/* ── Hero Section ───────────────────────────────────────────── */}
      <section className="relative pt-10 pb-12 sm:min-h-[76vh] sm:flex sm:flex-col sm:justify-center sm:items-center px-4 sm:px-6 lg:px-8 sm:pt-8 sm:pb-12">
        <div className="relative z-10 text-center max-w-4xl mx-auto pointer-events-none select-none flex flex-col items-center">


          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 px-3.5 sm:px-4 py-1.5 bg-white/90 backdrop-blur-md border border-orange-200/80 shadow-sm rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wide sm:tracking-wider text-[#C2410C] flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary fill-primary shrink-0" />
            <span className="sm:hidden">POS, QR Menu &amp; Delivery</span>
            <span className="hidden sm:inline">Billing, QR Menu &amp; Delivery — Cafes, Bakeries &amp; Retail</span>
          </motion.div>

          <motion.h1
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-extrabold tracking-tight leading-[1.1] text-zinc-900 drop-shadow-sm px-2"
          >
            Start Billing<br />
            <span className="text-primary bg-none">In 5 Minutes.</span>
          </motion.h1>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="mt-5 text-base sm:text-xl md:text-2xl text-zinc-600 max-w-2xl mx-auto leading-relaxed drop-shadow-sm"
          >
            Billing, QR ordering &amp; direct delivery on any device — core from ₹2,499/yr ($32 global).
          </motion.p>
          <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 font-medium">
            Optional ERP add-ons (KOT, Inventory, CRM) priced separately.
          </p>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 pointer-events-auto w-full max-w-md mx-auto"
          >
            <a
              href="#contact-demo"
              onClick={() => trackEvent('cta_demo_click', { location: 'hero' })}
              className="w-full sm:w-auto px-7 py-4 bg-[#EA580C] hover:bg-primary text-white rounded-full font-bold flex items-center justify-center gap-2 shadow-xl shadow-orange-500/25 hover:shadow-orange-500/35 transition-all text-sm cursor-pointer"
            >
              <span>Request Free Live Demo</span>
              <ChevronRight className="w-4 h-4" />
            </a>
            <a
              href="#pricing"
              onClick={() => trackEvent('cta_pricing_click', { location: 'hero' })}
              className="w-full sm:w-auto px-7 py-4 bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-200/90 rounded-full font-bold flex items-center justify-center gap-2 transition-all shadow-sm text-sm cursor-pointer"
            >
              See Pricing & Kits
            </a>
          </motion.div>

          <p className="mt-4 text-xs font-semibold text-zinc-600 pointer-events-auto">
            ★ 5.0 Google &nbsp;·&nbsp; Any Thermal Printer &nbsp;·&nbsp; 0% Order Commission
          </p>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-900">
              Up & Running in 3 Steps
            </h2>
            <p className="mt-4 text-zinc-600 text-lg font-medium">No complex setup. No IT team needed.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Choose Your Kit', desc: 'Pick a Starter or Pro kit with a Bluetooth, LAN, or USB printer, or get software only if you already have one.', icon: Package },
              { step: '02', title: 'We Set You Up', desc: 'Our team configures your menu, categories, and POS settings. You just share your details.', icon: Settings2 },
              { step: '03', title: 'Start Billing', desc: "Install the app, connect your printer, and start taking orders. It's that simple.", icon: Receipt },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="relative p-8 rounded-[2rem] bg-white/60 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:bg-white/80 transition-all text-center"
              >
                <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-orange-50 border border-orange-100/80 flex items-center justify-center text-primary shadow-xs">
                  <s.icon className="w-6 h-6 stroke-[1.8]" />
                </div>
                <span className="text-xs font-bold text-primary uppercase tracking-widest">Step {s.step}</span>
                <h3 className="text-xl font-bold text-zinc-900 mt-2 mb-2">{s.title}</h3>
                <p className="text-zinc-600 text-sm leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing Bundles ────────────────────────────────────────── */}
      <section id="pricing" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-900">
              Simple, Transparent Pricing
            </h2>
            <p className="mt-4 text-zinc-600 text-lg font-medium">
              Pay only for what you need. Core billing, QR menu &amp; delivery included — Year 2+ renewal just ₹999/yr.
            </p>
            <div className="inline-flex items-center p-1 bg-white/80 backdrop-blur-md border border-zinc-200 rounded-full mt-6 shadow-xs">
              <button
                type="button"
                onClick={() => setBillingCurrencyOverride('INR')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  billingCurrency === 'INR'
                    ? 'bg-zinc-900 text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                India (INR ₹)
              </button>
              <button
                type="button"
                onClick={() => setBillingCurrencyOverride('USD')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  billingCurrency === 'USD'
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                International (USD $)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            {pricingPlans.map((plan, i) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`relative p-8 rounded-[2rem] border backdrop-blur-xl flex flex-col transition-all ${billingCurrency === 'USD' && plan.id === 'SOFTWARE_ONLY' ? 'order-first' : ''} ${plan.highlight
                    ? 'bg-zinc-900/90 border-zinc-700/50 text-white shadow-2xl scale-[1.03] ring-2 ring-primary/30'
                    : 'bg-white/70 border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)]'
                  }`}
              >
                {/* Badge */}
                {(billingCurrency === 'USD' && plan.id === 'SOFTWARE_ONLY' ? 'BEST FOR GLOBAL' : plan.badge) && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#EA580C] text-white text-xs font-bold rounded-full shadow-lg shadow-orange-500/30 flex items-center gap-1.5 whitespace-nowrap">
                    <Star className="w-3 h-3" /> {billingCurrency === 'USD' && plan.id === 'SOFTWARE_ONLY' ? 'BEST FOR GLOBAL' : plan.badge}
                  </div>
                )}

                {/* Printer Image */}
                {plan.printer ? (
                  <div className={`h-48 rounded-2xl flex items-center justify-center mb-6 overflow-hidden ${plan.highlight ? 'bg-zinc-800/50' : 'bg-zinc-50'}`}>
                    <picture>
                      <source
                        srcSet={plan.printerSize === '2-inch' ? '/printer-2inch.webp' : '/printer-3inch.webp'}
                        type="image/webp"
                      />
                      <img
                        src={plan.printerSize === '2-inch' ? '/printer-2inch.png' : '/printer-3inch.png'}
                        alt={plan.printer}
                        width={plan.printerSize === '2-inch' ? 163 : 144}
                        height={144}
                        className="h-36 w-auto object-contain drop-shadow-lg"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                          const parent = (e.currentTarget as HTMLElement).parentElement?.parentElement;
                          if (parent && !parent.querySelector('.printer-fallback')) {
                            const div = document.createElement('div');
                            div.className = 'printer-fallback flex flex-col items-center justify-center text-center p-4';
                            div.innerHTML = `<span class="text-xs font-bold ${plan.highlight ? 'text-zinc-300' : 'text-zinc-600'}">${plan.printer}</span>`;
                            parent.appendChild(div);
                          }
                        }}
                      />
                    </picture>
                  </div>
                ) : (
                  <div className={`h-48 rounded-2xl flex flex-col items-center justify-center mb-6 overflow-hidden ${plan.highlight ? 'bg-zinc-800/50' : 'bg-zinc-50'}`}>
                    <picture>
                      <source srcSet="/software-license.webp" type="image/webp" />
                      <img
                        src="/software-license.png"
                        alt="Software License"
                        width={112}
                        height={112}
                        className="h-28 w-28 object-contain drop-shadow-lg mb-2"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                          const parent = (e.currentTarget as HTMLElement).parentElement?.parentElement;
                          if (parent && !parent.querySelector('.software-fallback')) {
                            const div = document.createElement('div');
                            div.className = 'software-fallback flex flex-col items-center justify-center text-center';
                            div.innerHTML = `<span class="text-xs font-bold text-zinc-600">Software License Only</span>`;
                            parent.insertBefore(div, parent.firstChild);
                          }
                        }}
                      />
                    </picture>
                    <span className={`text-xs font-bold ${plan.highlight ? 'text-zinc-300' : 'text-zinc-600'}`}>Software License Only</span>
                  </div>
                )}

                {/* Plan Name */}
                <h3 className={`text-xl font-extrabold ${plan.highlight ? 'text-white' : 'text-zinc-900'}`}>
                  {plan.name}
                </h3>
                <p className={`text-xs mt-1 mb-4 ${plan.highlight ? 'text-zinc-300' : 'text-zinc-600'}`}>
                  {plan.bestFor}
                </p>

                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    {billingCurrency === 'USD' ? (
                      <>
                        <span className={`text-4xl font-extrabold ${plan.highlight ? 'text-white' : 'text-zinc-900'}`}>
                          ${(USD_PLAN_PRICES[plan.id]?.price ?? 32)}
                        </span>
                        <span className={`text-xs font-bold uppercase ${plan.highlight ? 'text-zinc-300' : 'text-zinc-600'}`}>
                          USD
                        </span>
                        {USD_PLAN_PRICES[plan.id]?.originalPrice && (
                          <span className={`text-sm line-through ${plan.highlight ? 'text-zinc-400' : 'text-zinc-600'}`}>
                            ${USD_PLAN_PRICES[plan.id]?.originalPrice}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <span className={`text-4xl font-extrabold ${plan.highlight ? 'text-white' : 'text-zinc-900'}`}>
                          ₹{plan.price.toLocaleString('en-IN')}
                        </span>
                        {plan.originalPrice && (
                          <span className={`text-sm line-through ${plan.highlight ? 'text-zinc-400' : 'text-zinc-600'}`}>
                            ₹{plan.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <p className={`text-[11px] font-semibold mt-1 ${plan.highlight ? 'text-zinc-300' : 'text-zinc-600'}`}>
                    {billingCurrency === 'USD'
                      ? plan.printer
                        ? 'Courier fee confirmed post-order · Local printers supported'
                        : `≈ $${((USD_PLAN_PRICES[plan.id]?.price ?? 32) / 12).toFixed(2)}/mo equivalent · Zero commission`
                      : plan.printer
                        ? 'One-time printer cost · Year 2+ ₹999/yr (₹2.7/day)'
                        : '≈ ₹6.8/day Year-1 · Year 2+ ₹999/yr (₹2.7/day)'}
                  </p>
                </div>

                {/* Features */}
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm">
                      <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlight ? 'text-orange-400' : 'text-emerald-600'}`} />
                      <span className={plan.highlight ? 'text-zinc-200' : 'text-zinc-700'}>{f}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  onClick={() => {
                    const activePrice = billingCurrency === 'USD'
                      ? (USD_PLAN_PRICES[plan.id]?.price ?? plan.price)
                      : plan.price;
                    trackEvent('pricing_plan_selected', {
                      plan_id: plan.id,
                      price: activePrice,
                      currency: billingCurrency,
                    });
                    setSelectedCheckoutPlan(plan);
                  }}
                  className={`w-full py-4 rounded-xl font-bold text-sm transition-all ${plan.highlight
                      ? 'bg-[#EA580C] text-white hover:bg-primary shadow-lg shadow-orange-500/30'
                      : 'bg-zinc-900 text-white hover:bg-zinc-800 shadow-md'
                    }`}
                >
                  Get Started
                </button>

                {/* Warranty / Guarantee note */}
                <p className={`text-[10px] mt-3 text-center ${plan.highlight ? 'text-zinc-300' : 'text-zinc-600'}`}>
                  <Shield className="w-3 h-3 inline mr-1" />
                  {plan.printer
                    ? 'Hardware warranty by manufacturer • Free menu setup'
                    : 'Instant email credentials • Zero per-order commission'}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Compact collapsed add-on disclosure keeps / simple while removing hidden-pricing doubt */}
          <details className="mt-8 max-w-2xl mx-auto rounded-2xl bg-white/75 border border-zinc-200/80 px-5 py-3.5 text-sm shadow-2xs group">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-2 font-bold text-zinc-800 hover:text-primary transition-colors">
              <span>+ View optional ERP add-on prices (KOT, Inventory, CRM)</span>
              <ChevronRight className="w-4 h-4 text-zinc-500 transition-transform duration-200 group-open:rotate-90 shrink-0" />
            </summary>
            <div className="mt-3.5 pt-3.5 border-t border-zinc-200/70 space-y-2 text-xs sm:text-sm text-zinc-700">
              <div className="flex justify-between gap-4"><span>Kitchen Order Ticket (KOT)</span><strong className="text-zinc-900 shrink-0">₹499/yr</strong></div>
              <div className="flex justify-between gap-4"><span>Credit Ledger (Udhaar) Tabs</span><strong className="text-zinc-900 shrink-0">₹499/yr</strong></div>
              <div className="flex justify-between gap-4"><span>Customer CRM, Loyalty &amp; WhatsApp Bill</span><strong className="text-zinc-900 shrink-0">₹999/yr</strong></div>
              <div className="flex justify-between gap-4"><span>Barcode Scanning &amp; Label Printing</span><strong className="text-zinc-900 shrink-0">₹999/yr</strong></div>
              <div className="flex justify-between gap-4"><span>Inventory, Purchase &amp; Stock ERP</span><strong className="text-zinc-900 shrink-0">₹1,999/yr</strong></div>
              <p className="pt-2 text-[11px] text-zinc-600">
                Add only the modules your outlet needs anytime. Outside India?{' '}
                <a href="https://wa.me/917012120844?text=Hi%20CafeQR!%20Please%20share%20USD%20pricing%20for%20optional%20ERP%20add-on%20modules." target="_blank" rel="noopener noreferrer" className="text-[#EA580C] font-bold underline">
                  Ask for USD add-on quotes on WhatsApp
                </a>.
              </p>
            </div>
          </details>
        </div>
      </section>

      {/* ── Key Features Grid ──────────────────────────────────────── */}
      <section id="features" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-900">
              Everything You Need to Run Your Business
            </h2>
            <p className="mt-4 text-zinc-600 text-lg font-medium">
              1-yr Base Plan (billing, QR ordering &amp; delivery) included — add KOT, WhatsApp Bill &amp; CRM, Credit Ledger, Barcode, or Inventory only when you need them.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="p-7 rounded-[2rem] bg-white/60 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:bg-white/80 transition-all"
              >
                <div className={`p-3 w-fit rounded-2xl mb-5 shadow-sm border ${f.color}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 mb-1.5">{f.title}</h3>
                <p className="text-zinc-600 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Play Store Apps Section ────────────────────────────────── */}
      <section id="apps" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/20">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Left side App Selectors */}
            <div className="bg-white/40 p-10 rounded-[3rem] backdrop-blur-xl border border-white/50 shadow-xl">
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-6 text-zinc-900">Official Mobile Suite</h2>
              <p className="text-zinc-700 text-lg mb-10 leading-relaxed font-medium">
                Connect and sync mobile operations directly to your main cloud database.
              </p>

              <div className="space-y-6">
                {/* POS App Card */}
                <div
                  onClick={() => setActiveApp('pos')}
                  className={`flex gap-5 items-start p-6 rounded-3xl border transition-all duration-300 cursor-pointer select-none ${activeApp === 'pos'
                      ? 'bg-white/95 border-primary/40 shadow-[0_8px_30px_rgba(0,0,0,0.06)] scale-[1.02]'
                      : 'bg-white/10 border-transparent hover:bg-white/40'
                    }`}
                >
                  <picture className="shrink-0">
                    <source srcSet="/logo-pos.webp" type="image/webp" />
                    <img src="/logo-pos.png" alt="POS App Logo" width={64} height={64} className="w-16 h-16 object-contain bg-white rounded-2xl shadow-sm border border-zinc-200 p-1" />
                  </picture>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-zinc-900">Cafe QR POS App</h3>
                      {activeApp === 'pos' && <span className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse"></span>}
                    </div>
                    <p className="text-zinc-600 text-sm mt-1 mb-3">Your master terminal register. Install on Android tablets, touch displays, or hand-held devices.</p>
                    <a
                      href="https://play.google.com/store/apps/details?id=com.cafeqr.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="View Cafe QR POS App on Google Play Store"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View on Play Store <ChevronRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Delivery App Card */}
                <div
                  onClick={() => setActiveApp('delivery')}
                  className={`flex gap-5 items-start p-6 rounded-3xl border transition-all duration-300 cursor-pointer select-none ${activeApp === 'delivery'
                      ? 'bg-white/95 border-primary/40 shadow-[0_8px_30px_rgba(0,0,0,0.06)] scale-[1.02]'
                      : 'bg-white/10 border-transparent hover:bg-white/40'
                    }`}
                >
                  <picture className="shrink-0">
                    <source srcSet="/logo-delivery.webp" type="image/webp" />
                    <img src="/logo-delivery.png" alt="Delivery App Logo" width={64} height={64} className="w-16 h-16 object-contain bg-white rounded-2xl shadow-sm border border-zinc-200 p-1" />
                  </picture>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-zinc-900">Cafe QR Delivery App</h3>
                      {activeApp === 'delivery' && <span className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse"></span>}
                    </div>
                    <p className="text-zinc-600 text-sm mt-1 mb-3">Driver tracking and dispatch system for fleet management.</p>
                    <a
                      href="https://play.google.com/store/apps/details?id=com.cafeqr.delivery"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="View Cafe QR Delivery App on Google Play Store"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View on Play Store <ChevronRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side Phone Simulator */}
            <div className="relative flex justify-center items-center">
              <div className="absolute w-72 h-72 bg-primary/10 rounded-full blur-[100px] -z-10"></div>

              <div className="w-full max-w-[325px] aspect-[9/19.2] bg-zinc-950 rounded-[3.2rem] p-3 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] relative border-4 border-zinc-900/90 ring-1 ring-zinc-800">
                <div className="absolute top-24 -left-1.5 w-1 h-12 bg-zinc-800 rounded-l-md border-l border-zinc-700"></div>
                <div className="absolute top-38 -left-1.5 w-1 h-12 bg-zinc-800 rounded-l-md border-l border-zinc-700"></div>
                <div className="absolute top-30 -right-1.5 w-1 h-16 bg-zinc-800 rounded-r-md border-r border-zinc-700"></div>

                <div className="w-full h-full bg-zinc-900 rounded-[2.5rem] overflow-hidden relative flex flex-col justify-between border border-zinc-800 shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]">
                  <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-28 h-6.5 bg-black rounded-full z-30 flex items-center justify-between px-3 text-[9px]">
                    <div className="w-2 h-2 bg-zinc-900 rounded-full border border-zinc-800/80"></div>
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                  </div>

                  <div className="flex justify-between items-center px-6 pt-4 text-[10px] font-bold text-zinc-900 z-20 mix-blend-difference select-none pointer-events-none">
                    <span className="text-white">11:40 AM</span>
                    <div className="flex gap-1.5 text-white items-center">
                      <Wifi className="w-3 h-3" />
                      <BatteryMedium className="w-3.5 h-3.5 text-white stroke-[2]" />
                    </div>
                  </div>

                  <div className="flex-1 w-full bg-zinc-50 flex flex-col justify-between p-4 pt-8 overflow-hidden relative">
                    <AnimatePresence mode="wait">
                      {activeApp === 'pos' ? (
                        receiptEjected ? (
                          <motion.div
                            key="pos-receipt"
                            initial={{ opacity: 0, y: -20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 280, damping: 22 }}
                            className="w-full h-full flex flex-col justify-between pt-2 pb-1"
                          >
                            <div className="bg-amber-50/70 rounded-xl p-2.5 border border-amber-200/90 shadow-md font-mono text-zinc-800 text-[9px] leading-tight flex-1 overflow-y-auto">
                              <div className="text-center border-b border-dashed border-zinc-400 pb-1.5 mb-1.5">
                                <div className="font-extrabold text-[11px] text-zinc-900 tracking-wider">CAFE QR RESTAURANT</div>
                                <div className="text-[8px] text-zinc-500">GSTIN: 32AABCU9603R1ZM</div>
                                <div className="text-[7.5px] text-zinc-400 mt-0.5">Bill: #1042 • Table: 04 • POS V2</div>
                              </div>
                              <div className="space-y-1 py-1">
                                <div className="flex justify-between font-semibold">
                                  <span>2x Cappuccino</span>
                                  <span>₹360.00</span>
                                </div>
                                <div className="flex justify-between font-semibold">
                                  <span>1x Paneer Tikka</span>
                                  <span>₹150.00</span>
                                </div>
                                <div className="flex justify-between font-semibold">
                                  <span>1x Choco Lava</span>
                                  <span>₹90.00</span>
                                </div>
                              </div>
                              <div className="border-t border-dashed border-zinc-400 my-1 pt-1 space-y-0.5 text-[8px] text-zinc-600">
                                <div className="flex justify-between">
                                  <span>Subtotal</span>
                                  <span>₹571.43</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>CGST (2.5%)</span>
                                  <span>₹14.28</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>SGST (2.5%)</span>
                                  <span>₹14.28</span>
                                </div>
                              </div>
                              <div className="border-t-2 border-zinc-900 my-1 pt-1 flex justify-between font-extrabold text-[11px] text-zinc-900">
                                <span>TOTAL PAID</span>
                                <span className="text-emerald-700">₹600.00</span>
                              </div>
                              <div className="text-center pt-1.5 text-[7.5px] text-zinc-500 border-t border-dashed border-zinc-300">
                                <span className="inline-block bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded text-[7.5px] mb-0.5">PAID VIA {settleMethod}</span>
                                <div>*** Thank You! Visit Again ***</div>
                                <div className="text-[7px] text-zinc-400">80mm Bluetooth ESC/POS</div>
                              </div>
                            </div>

                            <div className="pt-2 space-y-1">
                              <button
                                onClick={resetSimulator}
                                className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 shadow transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5 text-orange-400" /> Tear Receipt & New Order
                              </button>
                              <span className="text-[8px] text-emerald-600 block text-center font-bold">
                                ✓ Live Inventory & ERP Sync Complete
                              </span>
                            </div>
                          </motion.div>
                        ) : showSettleModal ? (
                          <motion.div
                            key="pos-settle-dialog"
                            initial={{ opacity: 0, y: 25 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 25 }}
                            transition={{ duration: 0.2 }}
                            className="w-full h-full flex flex-col justify-between pt-2 pb-1 bg-white rounded-2xl p-2.5 shadow-lg border border-zinc-200"
                          >
                            <div>
                              <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5 mb-2">
                                <div>
                                  <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-wider">POS V2 Settle Order</span>
                                  <p className="font-extrabold text-zinc-900 text-xs">Table 04 • ₹600.00</p>
                                </div>
                                <button
                                  onClick={() => setShowSettleModal(false)}
                                  className="text-zinc-400 hover:text-zinc-700 text-xs font-bold p-1 rounded-md"
                                >
                                  ✕
                                </button>
                              </div>

                              {/* Payment Method Selector */}
                              <div className="grid grid-cols-3 gap-1 bg-zinc-100 p-1 rounded-xl mb-2.5">
                                {(['UPI', 'CASH', 'CARD'] as const).map((method) => (
                                  <button
                                    key={method}
                                    onClick={() => setSettleMethod(method)}
                                    className={`py-1 text-[9.5px] font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${settleMethod === method
                                        ? 'bg-white text-zinc-900 shadow-sm'
                                        : 'text-zinc-500 hover:text-zinc-800'
                                      }`}
                                  >
                                    {method === 'UPI' && <QrCode className="w-2.5 h-2.5 text-primary" />}
                                    {method === 'CASH' && <Banknote className="w-2.5 h-2.5 text-emerald-600" />}
                                    {method === 'CARD' && <CreditCard className="w-2.5 h-2.5 text-blue-600" />}
                                    {method}
                                  </button>
                                ))}
                              </div>

                              {/* Method Details */}
                              {settleMethod === 'UPI' && (
                                <div className="bg-orange-50/70 border border-orange-200/60 rounded-xl p-2 flex flex-col items-center text-center">
                                  <div className="w-16 h-16 bg-white p-1 rounded-lg border border-orange-300 shadow-sm flex items-center justify-center relative">
                                    <svg viewBox="0 0 100 100" className="w-full h-full text-zinc-900 fill-current">
                                      <path d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z" />
                                      <path d="M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z" />
                                      <path d="M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z" />
                                      <path d="M40,10 h20 v10 h-20 z M40,30 h10 v20 h-10 z M60,40 h30 v10 h-30 z M40,70 h20 v20 h-20 z M70,70 h20 v10 h-20 z M80,90 h10 v10 h-10 z" />
                                    </svg>
                                    <div className="absolute inset-0 border-2 border-primary/40 rounded-lg animate-pulse pointer-events-none" />
                                  </div>
                                  <span className="text-[8.5px] font-bold text-zinc-800 mt-1.5">Scan with GPay / PhonePe / Paytm</span>
                                  <span className="text-[7.5px] text-zinc-500">Auto-detects incoming UPI payment webhook</span>
                                </div>
                              )}

                              {settleMethod === 'CASH' && (
                                <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-xl p-2 space-y-1.5">
                                  <div className="text-[8.5px] font-semibold text-zinc-700">Quick Tender:</div>
                                  <div className="grid grid-cols-3 gap-1">
                                    <span className="px-1.5 py-1 bg-white border border-emerald-300 rounded text-[8.5px] font-bold text-center text-emerald-800">₹600 (Exact)</span>
                                    <span className="px-1.5 py-1 bg-white border border-zinc-200 rounded text-[8.5px] font-bold text-center text-zinc-700">₹1,000</span>
                                    <span className="px-1.5 py-1 bg-white border border-zinc-200 rounded text-[8.5px] font-bold text-center text-zinc-700">₹2,000</span>
                                  </div>
                                  <div className="flex justify-between text-[8.5px] font-bold text-zinc-800 pt-1 border-t border-emerald-200/50">
                                    <span>Change Return:</span>
                                    <span className="text-emerald-700 font-extrabold">₹0.00</span>
                                  </div>
                                </div>
                              )}

                              {settleMethod === 'CARD' && (
                                <div className="bg-blue-50/70 border border-blue-200/60 rounded-xl p-2.5 flex flex-col items-center text-center">
                                  <CreditCard className="w-7 h-7 text-blue-600 mb-1" />
                                  <span className="text-[9px] font-bold text-zinc-800">EDC Card Machine</span>
                                  <span className="text-[7.5px] text-zinc-500">Swipe, Dip or Tap card on POS Terminal</span>
                                </div>
                              )}
                            </div>

                            <div className="space-y-1 pt-1.5">
                              <button
                                onClick={handleSettleOrder}
                                disabled={isPrinting}
                                className="w-full py-2.5 bg-[#EA580C] hover:bg-primary disabled:opacity-75 text-white font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 shadow-md transition-all"
                              >
                                {isPrinting ? (
                                  <>
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    <span>Printing Thermal Bill...</span>
                                  </>
                                ) : (
                                  <>
                                    <Printer className="w-3 h-3" />
                                    <span>Complete & Print Bill (₹600)</span>
                                  </>
                                )}
                              </button>
                              <span className="text-[7.5px] text-zinc-400 block text-center font-medium">
                                Sends ESC/POS command to 58mm/80mm printer
                              </span>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="pos-screen"
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 30 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="w-full h-full flex flex-col justify-between pt-2 pb-1"
                          >
                            <div>
                              <div className="flex items-center gap-2 mb-2 bg-white p-2 rounded-2xl border border-zinc-200/50 shadow-sm">
                                <picture className="shrink-0">
                                  <source srcSet="/logo-pos.webp" type="image/webp" />
                                  <img src="/logo-pos.png" alt="POS App Logo" width={32} height={32} className="w-8 h-8 object-contain" />
                                </picture>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <p className="font-extrabold text-zinc-900 text-xs leading-tight">Cafe QR POS V2</p>
                                    <span className="text-[8.5px] font-bold text-zinc-600">Table 04</span>
                                  </div>
                                  <span className="inline-flex items-center gap-1 text-[8px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full border border-emerald-100">
                                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-pulse"></span>
                                    Printer Connected
                                  </span>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex justify-between items-center px-1">
                                  <p className="text-[8.5px] font-extrabold text-zinc-600 uppercase tracking-wider">Active Ticket #1042</p>
                                  <span className="text-[8px] bg-orange-100 text-primary font-bold px-1.5 py-0.2 rounded">3 Items</span>
                                </div>
                                <div className="bg-white rounded-2xl p-2.5 border border-zinc-200/50 shadow-sm space-y-1.5">
                                  <div className="flex justify-between text-[10.5px] font-semibold text-zinc-800"><span>2x Cappuccino</span><span className="font-bold text-zinc-900">₹360</span></div>
                                  <div className="flex justify-between text-[10.5px] font-semibold text-zinc-800"><span>1x Paneer Tikka</span><span className="font-bold text-zinc-900">₹150</span></div>
                                  <div className="flex justify-between text-[10.5px] font-semibold text-zinc-800 border-b border-dashed border-zinc-200 pb-1"><span>1x Choco Lava</span><span className="font-bold text-zinc-900">₹90</span></div>
                                  <div className="flex justify-between text-xs font-bold text-zinc-900 pt-0.5"><span>Total Due</span><span className="text-primary font-extrabold text-sm">₹600</span></div>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1.5 pt-1.5">
                              <button
                                onClick={() => setShowSettleModal(true)}
                                className="w-full py-2.5 bg-[#EA580C] hover:bg-primary text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-[0.98]"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" /> Settle Order (₹600)
                              </button>
                              <span className="text-[8px] text-zinc-600 block text-center font-medium">
                                Tap to test Cash / UPI / Card Settle Flow
                              </span>
                            </div>
                          </motion.div>
                        )
                      ) : (
                        <motion.div key="delivery-screen" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25, ease: "easeInOut" }} className="w-full h-full flex flex-col justify-between pt-4">
                          <div>
                            <div className="flex items-center gap-3 mb-6 bg-white p-3 rounded-2xl border border-zinc-200/50 shadow-sm">
                              <picture className="shrink-0">
                                <source srcSet="/logo-delivery.webp" type="image/webp" />
                                <img src="/logo-delivery.png" alt="Delivery App Logo" width={40} height={40} className="w-10 h-10 object-contain" />
                              </picture>
                              <div>
                                <p className="font-extrabold text-zinc-900 text-sm leading-tight">Cafe QR Delivery</p>
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-primary bg-orange-50 px-2 py-0.5 rounded-full mt-0.5 border border-orange-100">
                                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
                                  Active Shift
                                </span>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <p className="text-[10px] font-extrabold text-zinc-600 uppercase tracking-wider px-1">Upcoming Deliveries</p>
                              <div className="bg-white rounded-2xl p-3 border border-zinc-200/50 shadow-sm flex items-center justify-between">
                                <div className="space-y-0.5">
                                  <span className="text-[10px] font-bold text-zinc-600">Order #4829</span>
                                  <p className="text-xs font-bold text-zinc-900">Pizza Plaza, Sector 4</p>
                                  <p className="text-[9px] text-zinc-600 font-medium">Distance: 1.2 km</p>
                                </div>
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-full shrink-0">Ready</span>
                              </div>
                              <div className="h-28 bg-sky-50 border border-sky-100 rounded-2xl relative overflow-hidden flex items-center justify-center p-2 shadow-inner">
                                <svg className="absolute w-full h-full inset-0 p-4" viewBox="0 0 100 50">
                                  <path d="M 10 40 Q 50 10 90 30" fill="none" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                                  <path d="M 10 40 Q 50 10 90 30" fill="none" stroke="#C2410C" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 3" />
                                </svg>
                                <div className="absolute left-[13%] bottom-[20%] w-3 h-3 bg-zinc-900 rounded-full border-2 border-white shadow-sm flex items-center justify-center">
                                  <div className="w-1 h-1 bg-white rounded-full"></div>
                                </div>
                                <div className="absolute right-[13%] bottom-[38%] text-primary animate-bounce">
                                  <MapPin className="w-4 h-4 fill-primary text-white" />
                                </div>
                                <span className="absolute bottom-2 left-3 text-[8px] font-bold text-zinc-600 bg-white/80 px-2 py-0.5 rounded-full border border-zinc-200">Simulating Route...</span>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-2.5">
                            <button className="w-full py-3.5 bg-zinc-900 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors shadow-md">
                              Start Delivery Route
                            </button>
                            <span className="text-[9px] text-zinc-600 block text-center font-semibold">Driver ID: Riyas (Online)</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 bg-zinc-300 rounded-full z-20"></div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Google Reviews Section ─────────────────────────────────── */}
      <GoogleReviewsSection />

      {/* ── Contact for Demo Section (Square & Toast Standard) ───────── */}
      <ContactDemoSection backendApiUrl={backendApiUrl} posLoginUrl={posLoginUrl} />

      {/* ── FAQ ────────────────────────────────────────────────────── */}
      <FAQ />
      </main>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <SiteFooter
        posLoginUrl={posLoginUrl}
        onOpenTerms={() => {
          window.location.hash = 'terms';
          window.scrollTo(0, 0);
        }}
      />

      {/* ── Sticky Responsive WhatsApp Floating Action Button ───────── */}
      <FloatingWhatsApp />

      {/* ── Checkout Modal ─────────────────────────────────────────── */}
      {checkoutPlan && (
        <CheckoutModal
          plan={checkoutPlan}
          onClose={() => setSelectedCheckoutPlan(null)}
          backendApiUrl={backendApiUrl}
          preferredCurrency={billingCurrency}
        />
      )}

    </div>
  );
}

export default App;
