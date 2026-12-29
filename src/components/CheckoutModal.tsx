import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, User, Phone, Mail, Check, AlertCircle, Loader2, Package, Globe, Building2 } from 'lucide-react';
import { trackEvent, readMetaBrowserIds, formatAttributionSummary, isProductionAnalyticsHost } from '../utils/analytics';
import {
  COUNTRIES,
  type CountryOption,
  detectBrowserCountryAndTimezone,
  findCountryOption,
  formatApproxLocal,
  getDisplayPlanPrice,
} from '../data/countries';

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  printer?: string;
  printerSize?: string;
}

interface CheckoutModalProps {
  plan: PricingPlan | null;
  onClose: () => void;
  backendApiUrl: string;
  preferredCurrency?: 'INR' | 'USD';
}

interface CustomerForm {
  name: string;
  businessName: string;
  posType: string;
  phone: string;
  email: string;
  addressLine1: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
}

const initialForm: CustomerForm = {
  name: '',
  businessName: '',
  posType: 'RESTAURANT',
  phone: '',
  email: '',
  addressLine1: '',
  area: '',
  city: '',
  state: '',
  pincode: '',
};

const POS_TYPES = [
  { value: 'CAFE', label: 'Cafe & Bistro' },
  { value: 'RESTAURANT', label: 'Restaurant & Dining' },
  { value: 'QSR', label: 'QSR / Fast Food' },
  { value: 'BAKERY', label: 'Bakery & Pastry' },
  { value: 'FOOD_TRUCK', label: 'Food Truck / Kiosk' },
  { value: 'GROCERY', label: 'Grocery & Supermarket' },
  { value: 'BOUTIQUE', label: 'Retail & Boutique' },
  { value: 'OTHERS', label: 'Other Business' },
];

const ADDON_MODULES = [
  { id: 'KOT', label: 'Kitchen Order Ticket (KOT)', inrPrice: 499, usdPrice: 6 },
  { id: 'CREDIT_LEDGER', label: 'Credit Ledger (Udhaar) Tabs', inrPrice: 499, usdPrice: 6 },
  { id: 'CRM', label: 'Customer CRM, Loyalty & WhatsApp Bill', inrPrice: 999, usdPrice: 12 },
  { id: 'BARCODE_SCANNER', label: 'Barcode Scanning & Label Printing', inrPrice: 999, usdPrice: 12 },
  { id: 'INVENTORY', label: 'Inventory, Purchase & Stock ERP', inrPrice: 1999, usdPrice: 24 },
] as const;

function isCheckoutAddonsEnabled(): boolean {
  return (import.meta.env.VITE_ENABLE_CHECKOUT_ADDONS ?? '').trim() === 'true' || !isProductionAnalyticsHost();
}

function getAddonPrice(addon: (typeof ADDON_MODULES)[number], currency: 'INR' | 'USD'): number {
  return currency === 'USD' ? addon.usdPrice : addon.inrPrice;
}

function formatCheckoutAmount(amount: number, currency: 'INR' | 'USD'): string {
  return currency === 'USD' ? `$${amount} USD` : `₹${amount.toLocaleString('en-IN')}`;
}

interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
  };
}

interface RazorpayCheckoutInstance {
  on: (event: string, callback: (response: RazorpayFailureResponse) => void) => void;
  open: () => void;
}

interface RazorpayConstructor {
  new(options: Record<string, unknown>): RazorpayCheckoutInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let razorpayLoadPromise: Promise<boolean> | null = null;

function ensureRazorpayLoaded(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayLoadPromise) {
    return razorpayLoadPromise;
  }

  razorpayLoadPromise = new Promise((resolve) => {
    const existing = document.getElementById('cafeqr-razorpay-checkout-js') as HTMLScriptElement | null;
    if (existing) {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => {
        razorpayLoadPromise = null;
        resolve(false);
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = 'cafeqr-razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      razorpayLoadPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return razorpayLoadPromise;
}

function resolveInitialSelection(preferredCurrency?: 'INR' | 'USD'): {
  isoCode: string;
  dialCode: string;
  timezone: string;
} {
  const detected = detectBrowserCountryAndTimezone();
  if (preferredCurrency === 'INR') {
    const inOpt = findCountryOption('IN');
    return { isoCode: inOpt.isoCode, dialCode: inOpt.dialCode, timezone: inOpt.defaultTimezone };
  }
  if (preferredCurrency === 'USD' && detected.isoCode === 'IN') {
    const others = findCountryOption('OTHERS');
    return { isoCode: others.isoCode, dialCode: others.dialCode, timezone: 'UTC' };
  }
  const opt = findCountryOption(detected.isoCode);
  return { isoCode: opt.isoCode, dialCode: opt.dialCode, timezone: detected.timezone || opt.defaultTimezone };
}

export default function CheckoutModal({ plan, onClose, backendApiUrl, preferredCurrency }: CheckoutModalProps) {
  const initialSelection = resolveInitialSelection(preferredCurrency);

  const [country, setCountry] = useState<string>(initialSelection.isoCode);
  const [dialCode, setDialCode] = useState<string>(initialSelection.dialCode);
  const [timezone, setTimezone] = useState<string>(initialSelection.timezone);
  const [form, setForm] = useState<CustomerForm>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerForm | 'dialCode', string>>>({});
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [confirmedPhone, setConfirmedPhone] = useState('');

  const isMountedRef = useRef(true);
  const paymentCompletedRef = useRef(false);
  const abandonSentRef = useRef(false);
  const abandonCaptureRef = useRef<(reason?: string) => boolean>(() => false);

  useEffect(() => {
    isMountedRef.current = true;
    if (plan) {
      void ensureRazorpayLoaded();
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [plan]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const sent = abandonCaptureRef.current('Escape pressed');
        if (plan && !paymentCompletedRef.current) {
          trackEvent('checkout_modal_closed', { plan_id: plan.id, stage: sent ? 'abandon_captured' : 'escape_dismissed' });
        }
        onClose();
      }
    };
    const onPageHide = () => {
      abandonCaptureRef.current('Tab closed');
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [onClose, plan]);

  useEffect(() => {
    abandonCaptureRef.current = (reason = 'Checkout modal closed') => {
      if (!plan || paymentCompletedRef.current || abandonSentRef.current) {
        return false;
      }
      const digits = form.phone.replace(/[^0-9]/g, '');
      const dialDigits = dialCode.replace(/[^0-9]/g, '');
      const e164 = dialDigits ? `+${dialDigits}${digits}` : (digits ? `+${digits}` : '');
      const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
      // Backend FounderLeadService requires a primary phone number; skip email-only exits to avoid HTTP 500.
      if (digits.length < 7) {
        return false;
      }
      abandonSentRef.current = true;
      const countryOpt = findCountryOption(country);
      const pricing = getDisplayPlanPrice(plan.id, plan.price, countryOpt.isoCode);
      const activeAddons = isCheckoutAddonsEnabled()
        ? ADDON_MODULES.filter((m) => selectedModules.includes(m.id))
        : [];
      const total = pricing.amount + activeAddons.reduce((sum, m) => sum + getAddonPrice(m, pricing.currency), 0);
      const totalFormatted = formatCheckoutAmount(total, pricing.currency);
      const addonsNote = activeAddons.length ? ` + ${activeAddons.map((m) => m.id).join(',')}` : '';
      const attrSummary = formatAttributionSummary();
      const abandonPayload = {
        name: form.name.trim() || 'Checkout Visitor',
        businessName: form.businessName.trim() || undefined,
        phone: e164 || digits,
        email: hasEmail ? form.email.trim() : undefined,
        city: form.city.trim() || countryOpt.name,
        source: 'CHECKOUT_ABANDON',
        notes: `Abandoned checkout: ${plan.id}${addonsNote} (${totalFormatted}) | ${reason} | Country: ${countryOpt.name}${attrSummary ? ` | ${attrSummary}` : ''}`,
      };
      try {
        void fetch(`${backendApiUrl}/api/v1/public/leads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(abandonPayload),
          keepalive: true,
        });
      } catch {
        // Non-blocking best-effort lead recovery
      }
      return true;
    };
  }, [backendApiUrl, country, dialCode, form, plan, selectedModules]);

  // Lock background body scroll and isolate mouse wheel when modal is open
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, []);

  if (!plan) return null;

  const selectedCountry: CountryOption = findCountryOption(country);
  const isIndia = selectedCountry.isoCode === 'IN';
  const addonsEnabled = isCheckoutAddonsEnabled();
  const displayPricing = getDisplayPlanPrice(plan.id, plan.price, selectedCountry.isoCode);
  const selectedAddonItems = addonsEnabled
    ? ADDON_MODULES.filter((m) => selectedModules.includes(m.id))
    : [];
  const addonsTotal = selectedAddonItems.reduce(
    (sum, m) => sum + getAddonPrice(m, displayPricing.currency),
    0
  );
  const totalAmount = displayPricing.amount + addonsTotal;
  const totalFormatted = formatCheckoutAmount(totalAmount, displayPricing.currency);
  const toggleAddon = (moduleId: string) => {
    setSelectedModules((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId]
    );
    setPaymentError('');
  };
  const cleanDialDigits = dialCode.replace(/[^0-9]/g, '');
  const cleanPhoneDigits = form.phone.replace(/[^0-9]/g, '');
  const formattedE164Phone = cleanDialDigits
    ? `+${cleanDialDigits}${cleanPhoneDigits}`
    : (cleanPhoneDigits ? `+${cleanPhoneDigits}` : '');

  const handleCountryChange = (newIso: string) => {
    const opt = findCountryOption(newIso);
    setCountry(opt.isoCode);
    setDialCode(opt.dialCode);
    setTimezone(opt.defaultTimezone);
    setErrors(prev => ({ ...prev, phone: '', pincode: '', dialCode: '' }));
    setPaymentError('');
  };

  const updateField = (key: keyof CustomerForm, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: '' }));
    setPaymentError('');
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof CustomerForm | 'dialCode', string>> = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.businessName.trim()) e.businessName = 'Business or cafe name is required';

    if (selectedCountry.isoCode === 'OTHERS' && !/^[1-9]\d{0,3}$/.test(cleanDialDigits)) {
      e.dialCode = 'Enter country code (e.g. +960)';
    }

    if (isIndia) {
      if (!/^[6-9]\d{9}$/.test(cleanPhoneDigits)) {
        e.phone = 'Enter a valid 10-digit Indian mobile number';
      }
    } else if (
      cleanPhoneDigits.length < selectedCountry.minDigits ||
      cleanPhoneDigits.length > selectedCountry.maxDigits
    ) {
      e.phone =
        selectedCountry.minDigits === selectedCountry.maxDigits
          ? `Enter a ${selectedCountry.minDigits}-digit ${selectedCountry.name} phone number`
          : `Enter a valid phone number (${selectedCountry.minDigits}–${selectedCountry.maxDigits} digits)`;
    }

    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      e.email = 'Enter a valid email';
    }

    if (plan?.printer) {
      if (!form.addressLine1.trim()) e.addressLine1 = 'Street / building address is required';
      if (!form.area.trim()) e.area = isIndia ? 'Area/locality is required' : 'District / Island / Area is required';
      if (!form.city.trim()) e.city = 'City is required';
      if (!form.state.trim()) e.state = isIndia ? 'State is required' : 'State / Province is required';
      if (isIndia) {
        if (!form.pincode.trim() || !/^\d{6}$/.test(form.pincode.trim())) {
          e.pincode = 'Enter a valid 6-digit pincode';
        }
      } else if (!form.pincode.trim() || !/^[A-Za-z0-9\s-]{2,12}$/.test(form.pincode.trim())) {
        e.pincode = 'Enter a valid Postal / ZIP code';
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const completeOrderSuccess = (confirmedOrderId: string) => {
    if (!isMountedRef.current || paymentCompletedRef.current) return;
    paymentCompletedRef.current = true;
    setOrderId(confirmedOrderId);
    setConfirmedPhone(formattedE164Phone || form.phone);
    trackEvent('checkout_payment_success', {
      plan_id: plan.id,
      price: totalAmount,
      currency: displayPricing.currency,
      country: selectedCountry.isoCode,
      order_id: confirmedOrderId,
    });
    setSuccess(true);
    setPaymentError('');
    setLoading(false);
  };

  const checkOrderStatus = async (razorpayOrderId: string): Promise<boolean> => {
    try {
      const statusRes = await fetch(`${backendApiUrl}/api/v1/public/hardware-order/status/${encodeURIComponent(razorpayOrderId)}`);
      if (!statusRes.ok) return false;
      const statusJson = await statusRes.json();
      const info = statusJson.data || statusJson;
      if (info?.status === 'PAID') {
        if (!isMountedRef.current) return true;
        completeOrderSuccess(info.orderId || razorpayOrderId);
        return true;
      }
    } catch {
      // Ignore transient poll errors cleanly
    }
    return false;
  };

  const pollOrderStatusWithRetry = async (razorpayOrderId: string, attempts: number, delayMs: number): Promise<boolean> => {
    for (let i = 0; i < attempts; i++) {
      if (!isMountedRef.current || paymentCompletedRef.current) return true;
      const paid = await checkOrderStatus(razorpayOrderId);
      if (paid) return true;
      if (i < attempts - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
    return false;
  };

  const handlePayment = async () => {
    if (!validate()) return;
    if (!agreedToTerms) {
      setPaymentError('Please agree to the Terms & Conditions');
      return;
    }

    setLoading(true);
    setPaymentError('');
    paymentCompletedRef.current = false;

    const customerPayload = {
      name: form.name.trim(),
      businessName: form.businessName.trim(),
      posType: form.posType,
      phone: formattedE164Phone || cleanPhoneDigits,
      email: form.email.trim(),
      country: selectedCountry.isoCode,
      dialCode: cleanDialDigits ? `+${cleanDialDigits}` : selectedCountry.dialCode,
      timezone,
      addressLine1: form.addressLine1.trim(),
      area: form.area.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
    };

    const selectedAddonsToSend = addonsEnabled ? selectedAddonItems.map((m) => m.id) : [];

    trackEvent('checkout_start_payment', {
      plan_id: plan.id,
      price: totalAmount,
      currency: displayPricing.currency,
      country: selectedCountry.isoCode,
    });

    try {
      // 1. Create payment order on backend (server computes authoritative amount & currency)
      const createRes = await fetch(`${backendApiUrl}/api/v1/public/hardware-order/create-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan.id,
          currency: displayPricing.currency,
          ...(selectedAddonsToSend.length > 0 ? { selectedModules: selectedAddonsToSend } : {}),
          customer: customerPayload,
        }),
      });

      if (!createRes.ok) {
        const errData = await createRes.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to create payment order');
      }

      const createData = await createRes.json();
      const payment = createData.data || createData;

      if (!payment.orderId || !payment.keyId) {
        throw new Error('Invalid payment response from server');
      }
      if (
        selectedAddonsToSend.length > 0 &&
        (!Array.isArray(payment.selectedModules) || payment.selectedModules.length !== selectedAddonsToSend.length)
      ) {
        throw new Error('Add-on checkout is not yet active on this server. Please uncheck add-ons or contact us on WhatsApp.');
      }

      // 2. Open Razorpay checkout (lazy-loaded on modal open)
      const razorpayReady = await ensureRazorpayLoaded();
      if (!razorpayReady || !window.Razorpay) {
        throw new Error('Payment gateway could not be loaded. Please check your connection and try again.');
      }

      const prefill: Record<string, string> = {
        name: form.name.trim(),
        email: form.email.trim(),
      };
      if (formattedE164Phone.length >= 8) {
        prefill.contact = formattedE164Phone;
      }

      const options: Record<string, unknown> = {
        key: payment.keyId,
        amount: payment.amount,
        currency: payment.currency || displayPricing.currency,
        name: 'CafeQR POS',
        description: `${plan.name} — CafeQR POS`,
        order_id: payment.orderId,
        prefill,
        theme: { color: '#f97316' },
        modal: {
          ondismiss: async () => {
            if (!paymentCompletedRef.current && payment.orderId) {
              const recovered = await pollOrderStatusWithRetry(payment.orderId, 2, 1500);
              if (recovered) return;
            }
            abandonCaptureRef.current('Razorpay popup closed');
            if (isMountedRef.current) {
              setLoading(false);
            }
          },
        },
        handler: async (response: RazorpayPaymentResponse) => {
          try {
            // 3. Verify payment on backend
            const verifyRes = await fetch(`${backendApiUrl}/api/v1/public/hardware-order/verify-payment`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                planId: plan.id,
                customer: customerPayload,
                ...readMetaBrowserIds(),
              }),
            });

            if (!verifyRes.ok) {
              const errData = await verifyRes.json().catch(() => ({}));
              throw new Error(errData.message || 'Payment verification failed');
            }

            const verifyData = await verifyRes.json();
            completeOrderSuccess(verifyData.data?.orderId || response.razorpay_order_id || response.razorpay_payment_id);
          } catch (err: unknown) {
            // Fallback: webhook may have already captured & provisioned this order
            const recovered = await pollOrderStatusWithRetry(response.razorpay_order_id || payment.orderId, 4, 2000);
            if (!recovered && isMountedRef.current) {
              const message = err instanceof Error ? err.message : '';
              setPaymentError(message || 'Payment received; finalizing your workspace failed. Please contact support with order ID ' + payment.orderId);
            }
          } finally {
            if (isMountedRef.current) {
              setLoading(false);
            }
          }
        },
      };

      // Hide India-only payment methods for international buyers while keeping Cards & PayPal enabled
      if (!isIndia) {
        options.config = {
          display: {
            hide: [
              { method: 'upi' },
              { method: 'netbanking' },
              { method: 'emi' },
              { method: 'paylater' },
            ],
            preferences: {
              show_default_blocks: true,
            },
          },
        };
      }

      const checkout = new window.Razorpay(options);
      checkout.on('payment.failed', (resp: RazorpayFailureResponse) => {
        trackEvent('checkout_payment_failed', { plan_id: plan.id, country: selectedCountry.isoCode });
        setPaymentError(resp.error?.description || 'Payment failed. Please try with an international card or PayPal.');
        setLoading(false);
      });
      checkout.open();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      setPaymentError(message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const handleClose = () => {
    const sent = abandonCaptureRef.current('Checkout modal closed');
    if (!paymentCompletedRef.current) {
      trackEvent('checkout_modal_closed', { plan_id: plan.id, stage: sent ? 'abandon_captured' : 'dismissed' });
    }
    onClose();
  };

  const inputClass = (key: keyof CustomerForm | 'dialCode') =>
    `w-full px-4 py-3 bg-zinc-50 border rounded-xl text-sm outline-none transition-all ${errors[key] ? 'border-red-400 bg-red-50/50' : 'border-zinc-200 focus:border-primary focus:ring-2 focus:ring-primary/10'
    }`;

  const posLoginHref =
    typeof window !== 'undefined' &&
      (window.location.hostname.includes('test') || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? 'https://cafe-test-qr-frontend.vercel.app/login'
      : 'https://pos.cafeqr.in/login/';

  return (
    <AnimatePresence>
      <div data-lenis-prevent className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          onClick={handleClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, y: 25, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 25, scale: 0.96 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg max-h-[90vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 shrink-0">
            <div>
              <h3 className="text-lg font-bold text-zinc-900">Complete Your Order</h3>
              <p className="text-xs text-zinc-500 mt-0.5">{plan.name}</p>
            </div>
            <button onClick={handleClose} aria-label="Close checkout" className="p-2 rounded-full hover:bg-zinc-100 transition-colors text-zinc-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable content */}
          <div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            className="flex-1 overflow-y-auto px-6 py-5 space-y-5 overscroll-contain"
          >
            {success ? (
              <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Check className="w-8 h-8 text-emerald-600" />
                </div>
                <h4 className="text-xl font-bold text-zinc-900">Payment Successful!</h4>
                <p className="text-sm text-zinc-600 max-w-xs">
                  Your order <strong className="text-zinc-900">{orderId}</strong> is confirmed and your{' '}
                  <strong>1-Year CafeQR POS account ({form.businessName})</strong> is active.
                </p>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-900 text-left w-full space-y-1.5">
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>
                      <strong>Account Credentials:</strong> We&apos;ve emailed your POS login credentials to <strong>{form.email}</strong>.
                    </span>
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Workspace defaults set for <strong>{selectedCountry.name}</strong> ({selectedCountry.posCurrency.code} / {timezone}). Our onboarding team can reach out to <strong>{confirmedPhone || formattedE164Phone}</strong> if needed.
                  </p>
                </div>
                {plan.printer && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 w-full text-center flex items-center justify-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    {isIndia ? (
                      <span>Estimated printer dispatch: <strong>3-5 business days</strong> (Free Shipping)</span>
                    ) : (
                      <span>International hardware dispatch: <strong>our team will confirm courier tracking via email / WhatsApp</strong>.</span>
                    )}
                  </div>
                )}
                <a
                  href={posLoginHref}
                  className="w-full py-3.5 bg-[#EA580C] hover:bg-primary text-white font-bold rounded-xl text-sm transition-colors block text-center shadow-lg shadow-orange-500/20"
                >
                  Go to POS Login →
                </a>
              </div>
            ) : (
              <>
                {/* Order Summary */}
                <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide">Order Summary</h4>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-zinc-700">
                      {isIndia ? '🇮🇳 INR Checkout' : '🌍 Global USD Checkout'}
                    </span>
                  </div>
                  {plan.printer && (
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-700">{plan.printer}</span>
                      <span className="font-medium text-zinc-800">Included</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-700">CafeQR POS Software — 1 Year</span>
                    <span className="font-medium text-zinc-800">Included</span>
                  </div>
                  {selectedAddonItems.map((addon) => (
                    <div key={addon.id} className="flex justify-between text-sm">
                      <span className="text-zinc-700">{addon.label}</span>
                      <span className="font-medium text-zinc-800 shrink-0 ml-2">
                        +{formatCheckoutAmount(getAddonPrice(addon, displayPricing.currency), displayPricing.currency)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-700">Free Setup & Onboarding</span>
                    <span className="font-medium text-emerald-600">Free</span>
                  </div>
                  <div className="border-t border-dashed border-zinc-200 my-2" />
                  <div className="flex justify-between text-base font-bold">
                    <span className="text-zinc-900">Total</span>
                    <span className="text-[#C2410C]">{totalFormatted}</span>
                  </div>
                  {!isIndia && (
                    <p className="text-[11px] text-zinc-600 pt-1">
                      Billed in <strong>USD</strong> via Razorpay (International Visa / Mastercard / Amex &amp; PayPal).{formatApproxLocal(totalAmount, selectedCountry.posCurrency.code)} Your POS workspace automatically uses <strong>{selectedCountry.posCurrency.code} ({selectedCountry.posCurrency.symbol})</strong> &amp; <strong>{timezone}</strong>.
                    </p>
                  )}
                </div>

                {/* Optional ERP Add-On Modules (gated until Production backend runs V1_233) */}
                {addonsEnabled && (
                  <div className="bg-white rounded-2xl p-4 border border-zinc-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-zinc-600 uppercase tracking-wide">
                        Optional ERP Add-Ons (1 Year)
                      </h4>
                      <span className="text-[11px] text-zinc-500">Add anytime</span>
                    </div>
                    <div className="space-y-2">
                      {ADDON_MODULES.map((addon) => {
                        const checked = selectedModules.includes(addon.id);
                        return (
                          <label
                            key={addon.id}
                            className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'bg-orange-50 border-orange-300 text-zinc-900'
                                : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-300'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAddon(addon.id)}
                                className="w-4 h-4 rounded border-zinc-300 accent-[#EA580C] shrink-0"
                              />
                              <span className="font-medium leading-snug">{addon.label}</span>
                            </span>
                            <span className="font-bold text-[#C2410C] shrink-0">
                              +{formatCheckoutAmount(getAddonPrice(addon, displayPricing.currency), displayPricing.currency)}/yr
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Country & Business Details */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5" /> Country & Workspace
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <select
                        value={country}
                        onChange={(e) => handleCountryChange(e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl text-sm outline-none font-medium text-zinc-800"
                        aria-label="Country"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c.isoCode} value={c.isoCode}>
                            {c.name} ({c.dialCode})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <select
                        value={form.posType}
                        onChange={(e) => updateField('posType', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl text-sm outline-none font-medium text-zinc-800"
                        aria-label="Business Type"
                      >
                        {POS_TYPES.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input
                        className={`${inputClass('businessName')} pl-9`}
                        placeholder="Business / Cafe / Restaurant Name"
                        value={form.businessName}
                        onChange={(e) => updateField('businessName', e.target.value)}
                      />
                    </div>
                    {errors.businessName && <p className="text-xs text-red-500 mt-1">{errors.businessName}</p>}
                  </div>
                </div>

                {/* Customer Details */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide flex items-center gap-2">
                    <User className="w-3.5 h-3.5" /> Contact Details
                  </h4>
                  <div>
                    <input
                      className={inputClass('name')}
                      placeholder="Full Name"
                      value={form.name}
                      onChange={e => updateField('name', e.target.value)}
                    />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex gap-2">
                        {selectedCountry.isoCode === 'OTHERS' ? (
                          <input
                            className={`w-24 shrink-0 px-3 py-3 bg-zinc-50 border rounded-xl text-sm outline-none font-semibold text-zinc-800 ${errors.dialCode ? 'border-red-400 bg-red-50/50' : 'border-zinc-200 focus:border-primary'
                              }`}
                            placeholder="+Code"
                            value={dialCode}
                            onChange={(e) => {
                              setDialCode(e.target.value);
                              setErrors(prev => ({ ...prev, dialCode: '' }));
                            }}
                            maxLength={6}
                            inputMode="tel"
                          />
                        ) : (
                          <div className="px-3.5 py-3 bg-zinc-100 border border-zinc-200 rounded-xl text-sm font-semibold text-zinc-700 shrink-0 flex items-center">
                            {dialCode}
                          </div>
                        )}
                        <div className="relative flex-1">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                          <input
                            className={`${inputClass('phone')} pl-9`}
                            placeholder={isIndia ? '10-digit Mobile Number' : 'Mobile / WhatsApp Number'}
                            value={form.phone}
                            onChange={e => updateField('phone', e.target.value)}
                            maxLength={15}
                            inputMode="tel"
                          />
                        </div>
                      </div>
                      {(errors.dialCode || errors.phone) && (
                        <p className="text-xs text-red-500 mt-1">{errors.dialCode || errors.phone}</p>
                      )}
                    </div>
                    <div>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <input
                          className={`${inputClass('email')} pl-9`}
                          placeholder="Email (POS login credentials sent here)"
                          value={form.email}
                          onChange={e => updateField('email', e.target.value)}
                        />
                      </div>
                      {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      We only use these details to send your login and help with free setup.
                    </p>
                  </div>
                </div>

                {/* Shipping Address */}
                {plan.printer && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" /> Shipping Address ({selectedCountry.name})
                    </h4>
                    <div>
                      <input
                        className={inputClass('addressLine1')}
                        placeholder={isIndia ? 'House / Flat / Building' : 'Street Address / Building'}
                        value={form.addressLine1}
                        onChange={e => updateField('addressLine1', e.target.value)}
                      />
                      {errors.addressLine1 && <p className="text-xs text-red-500 mt-1">{errors.addressLine1}</p>}
                    </div>
                    <div>
                      <input
                        className={inputClass('area')}
                        placeholder={isIndia ? 'Area / Locality / Street' : 'District / Island / Area'}
                        value={form.area}
                        onChange={e => updateField('area', e.target.value)}
                      />
                      {errors.area && <p className="text-xs text-red-500 mt-1">{errors.area}</p>}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <input
                          className={inputClass('city')}
                          placeholder="City"
                          value={form.city}
                          onChange={e => updateField('city', e.target.value)}
                        />
                        {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                      </div>
                      <div>
                        <input
                          className={inputClass('state')}
                          placeholder={isIndia ? 'State' : 'State / Atoll'}
                          value={form.state}
                          onChange={e => updateField('state', e.target.value)}
                        />
                        {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                      </div>
                      <div>
                        <input
                          className={inputClass('pincode')}
                          placeholder={isIndia ? 'Pincode' : 'Postal / ZIP'}
                          value={form.pincode}
                          onChange={e => updateField('pincode', e.target.value)}
                          maxLength={isIndia ? 6 : 12}
                          inputMode={isIndia ? 'numeric' : 'text'}
                        />
                        {errors.pincode && <p className="text-xs text-red-500 mt-1">{errors.pincode}</p>}
                      </div>
                    </div>
                    {!isIndia && (
                      <p className="text-[11px] text-zinc-600">
                        International courier fee &amp; customs are confirmed before dispatch — most global outlets pick Software Only ($32/yr) with a local ESC/POS printer.
                      </p>
                    )}
                  </div>
                )}

                {/* Warranty Disclaimer */}
                {plan.printer && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                    <strong>⚠️ Hardware Warranty Notice:</strong> Printer warranty is provided exclusively by the manufacturer. CafeQR provides software support only.
                    <a href="#terms" target="_blank" rel="noopener noreferrer" className="underline ml-1 font-semibold">Read Terms</a>
                  </div>
                )}

                {/* Terms checkbox */}
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={e => { setAgreedToTerms(e.target.checked); setPaymentError(''); }}
                    className="mt-0.5 w-4 h-4 rounded border-zinc-300 text-primary focus:ring-primary accent-[#f97316]"
                  />
                  <span className="text-xs text-zinc-600 leading-relaxed">
                    I agree to the <a href="#terms" target="_blank" rel="noopener noreferrer" className="text-primary font-semibold underline">Terms & Conditions</a> including the hardware warranty disclaimer and refund policy.
                  </span>
                </label>

                {/* Error */}
                {paymentError && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {paymentError}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer CTA */}
          {!success && (
            <div className="px-6 py-4 border-t border-zinc-100 bg-white">
              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full py-4 bg-[#EA580C] hover:bg-primary disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 text-sm"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                ) : (
                  `Pay ${totalFormatted}`
                )}
              </button>
              <p className="text-center text-[10px] text-zinc-500 mt-2 font-semibold uppercase tracking-wider">
                🔒 Secured by Razorpay — {isIndia ? 'UPI / Cards / Netbanking' : 'International Cards & PayPal'}
              </p>
            </div>
          )}

          {success && (
            <div className="px-6 py-4 border-t border-zinc-100">
              <button
                onClick={onClose}
                className="w-full py-3.5 bg-zinc-900 text-white font-bold rounded-xl text-sm hover:bg-zinc-800 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
