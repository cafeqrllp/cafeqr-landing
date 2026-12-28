export interface CountryOption {
  isoCode: string;
  name: string;
  dialCode: string;
  minDigits: number;
  maxDigits: number;
  defaultTimezone: string;
  posCurrency: {
    code: string;
    symbol: string;
    name: string;
  };
}

export const COUNTRIES: CountryOption[] = [
  { isoCode: 'IN', name: 'India', dialCode: '+91', minDigits: 10, maxDigits: 10, defaultTimezone: 'Asia/Kolkata', posCurrency: { code: 'INR', symbol: '₹', name: 'Indian Rupee' } },
  { isoCode: 'MV', name: 'Maldives', dialCode: '+960', minDigits: 7, maxDigits: 7, defaultTimezone: 'Indian/Maldives', posCurrency: { code: 'MVR', symbol: 'Rf', name: 'Maldivian Rufiyaa' } },
  { isoCode: 'AE', name: 'United Arab Emirates', dialCode: '+971', minDigits: 8, maxDigits: 9, defaultTimezone: 'Asia/Dubai', posCurrency: { code: 'AED', symbol: 'AED', name: 'UAE Dirham' } },
  { isoCode: 'SA', name: 'Saudi Arabia', dialCode: '+966', minDigits: 9, maxDigits: 9, defaultTimezone: 'Asia/Riyadh', posCurrency: { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal' } },
  { isoCode: 'QA', name: 'Qatar', dialCode: '+974', minDigits: 8, maxDigits: 8, defaultTimezone: 'Asia/Qatar', posCurrency: { code: 'QAR', symbol: 'QAR', name: 'Qatari Riyal' } },
  { isoCode: 'OM', name: 'Oman', dialCode: '+968', minDigits: 8, maxDigits: 8, defaultTimezone: 'Asia/Muscat', posCurrency: { code: 'OMR', symbol: 'OMR', name: 'Omani Rial' } },
  { isoCode: 'KW', name: 'Kuwait', dialCode: '+965', minDigits: 8, maxDigits: 8, defaultTimezone: 'Asia/Kuwait', posCurrency: { code: 'KWD', symbol: 'KWD', name: 'Kuwaiti Dinar' } },
  { isoCode: 'BH', name: 'Bahrain', dialCode: '+973', minDigits: 8, maxDigits: 8, defaultTimezone: 'Asia/Bahrain', posCurrency: { code: 'BHD', symbol: 'BHD', name: 'Bahraini Dinar' } },
  { isoCode: 'US', name: 'United States', dialCode: '+1', minDigits: 10, maxDigits: 10, defaultTimezone: 'America/New_York', posCurrency: { code: 'USD', symbol: '$', name: 'US Dollar' } },
  { isoCode: 'GB', name: 'United Kingdom', dialCode: '+44', minDigits: 10, maxDigits: 10, defaultTimezone: 'Europe/London', posCurrency: { code: 'GBP', symbol: '£', name: 'British Pound' } },
  { isoCode: 'SG', name: 'Singapore', dialCode: '+65', minDigits: 8, maxDigits: 8, defaultTimezone: 'Asia/Singapore', posCurrency: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' } },
  { isoCode: 'MY', name: 'Malaysia', dialCode: '+60', minDigits: 9, maxDigits: 10, defaultTimezone: 'Asia/Kuala_Lumpur', posCurrency: { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' } },
  { isoCode: 'AU', name: 'Australia', dialCode: '+61', minDigits: 9, maxDigits: 9, defaultTimezone: 'Australia/Sydney', posCurrency: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' } },
  { isoCode: 'CA', name: 'Canada', dialCode: '+1', minDigits: 10, maxDigits: 10, defaultTimezone: 'America/Toronto', posCurrency: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' } },
  { isoCode: 'DE', name: 'Germany', dialCode: '+49', minDigits: 7, maxDigits: 12, defaultTimezone: 'Europe/Berlin', posCurrency: { code: 'EUR', symbol: '€', name: 'Euro' } },
  { isoCode: 'FR', name: 'France', dialCode: '+33', minDigits: 9, maxDigits: 9, defaultTimezone: 'Europe/Paris', posCurrency: { code: 'EUR', symbol: '€', name: 'Euro' } },
  { isoCode: 'IT', name: 'Italy', dialCode: '+39', minDigits: 8, maxDigits: 11, defaultTimezone: 'Europe/Rome', posCurrency: { code: 'EUR', symbol: '€', name: 'Euro' } },
  { isoCode: 'ES', name: 'Spain', dialCode: '+34', minDigits: 9, maxDigits: 9, defaultTimezone: 'Europe/Madrid', posCurrency: { code: 'EUR', symbol: '€', name: 'Euro' } },
  { isoCode: 'NL', name: 'Netherlands', dialCode: '+31', minDigits: 9, maxDigits: 9, defaultTimezone: 'Europe/Amsterdam', posCurrency: { code: 'EUR', symbol: '€', name: 'Euro' } },
  { isoCode: 'CH', name: 'Switzerland', dialCode: '+41', minDigits: 9, maxDigits: 9, defaultTimezone: 'Europe/Zurich', posCurrency: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' } },
  { isoCode: 'JP', name: 'Japan', dialCode: '+81', minDigits: 9, maxDigits: 11, defaultTimezone: 'Asia/Tokyo', posCurrency: { code: 'JPY', symbol: '¥', name: 'Japanese Yen' } },
  { isoCode: 'KR', name: 'South Korea', dialCode: '+82', minDigits: 9, maxDigits: 11, defaultTimezone: 'Asia/Seoul', posCurrency: { code: 'KRW', symbol: '₩', name: 'South Korean Won' } },
  { isoCode: 'ID', name: 'Indonesia', dialCode: '+62', minDigits: 8, maxDigits: 12, defaultTimezone: 'Asia/Jakarta', posCurrency: { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' } },
  { isoCode: 'TH', name: 'Thailand', dialCode: '+66', minDigits: 9, maxDigits: 9, defaultTimezone: 'Asia/Bangkok', posCurrency: { code: 'THB', symbol: '฿', name: 'Thai Baht' } },
  { isoCode: 'PH', name: 'Philippines', dialCode: '+63', minDigits: 10, maxDigits: 10, defaultTimezone: 'Asia/Manila', posCurrency: { code: 'PHP', symbol: '₱', name: 'Philippine Peso' } },
  { isoCode: 'LK', name: 'Sri Lanka', dialCode: '+94', minDigits: 9, maxDigits: 9, defaultTimezone: 'Asia/Colombo', posCurrency: { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee' } },
  { isoCode: 'BD', name: 'Bangladesh', dialCode: '+880', minDigits: 10, maxDigits: 10, defaultTimezone: 'Asia/Dhaka', posCurrency: { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' } },
  { isoCode: 'NP', name: 'Nepal', dialCode: '+977', minDigits: 10, maxDigits: 10, defaultTimezone: 'Asia/Kathmandu', posCurrency: { code: 'NPR', symbol: 'Rs', name: 'Nepalese Rupee' } },
  { isoCode: 'OTHERS', name: 'Other Country', dialCode: '+', minDigits: 7, maxDigits: 15, defaultTimezone: 'UTC', posCurrency: { code: 'USD', symbol: '$', name: 'US Dollar' } },
];

export const USD_PLAN_PRICES: Record<string, { price: number; originalPrice?: number }> = {
  STARTER: { price: 59, originalPrice: 72 },
  PRO: { price: 95, originalPrice: 108 },
  SOFTWARE_ONLY: { price: 32 },
};

const TIMEZONE_TO_ISO: Record<string, string> = {
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Indian/Maldives': 'MV',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Qatar': 'QA',
  'Asia/Muscat': 'OM',
  'Asia/Kuwait': 'KW',
  'Asia/Bahrain': 'BH',
  'Europe/London': 'GB',
  'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Brisbane': 'AU',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'Europe/Berlin': 'DE',
  'Europe/Paris': 'FR',
  'Europe/Rome': 'IT',
  'Europe/Madrid': 'ES',
  'Europe/Amsterdam': 'NL',
  'Europe/Zurich': 'CH',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Jakarta': 'ID',
  'Asia/Bangkok': 'TH',
  'Asia/Manila': 'PH',
  'Asia/Colombo': 'LK',
  'Asia/Dhaka': 'BD',
  'Asia/Kathmandu': 'NP',
};

export function findCountryOption(isoCode: string): CountryOption {
  return COUNTRIES.find(c => c.isoCode === isoCode) || COUNTRIES[COUNTRIES.length - 1];
}

export function detectBrowserCountryAndTimezone(): { isoCode: string; timezone: string } {
  try {
    const rawTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!rawTz) {
      return { isoCode: 'IN', timezone: 'Asia/Kolkata' };
    }
    const timezone = rawTz === 'Asia/Calcutta' ? 'Asia/Kolkata' : rawTz;
    const mapped = TIMEZONE_TO_ISO[timezone];
    if (mapped) {
      return { isoCode: mapped, timezone };
    }
    return { isoCode: 'OTHERS', timezone };
  } catch {
    return { isoCode: 'IN', timezone: 'Asia/Kolkata' };
  }
}

export function isIndiaBrowserTimezone(): boolean {
  return detectBrowserCountryAndTimezone().isoCode === 'IN';
}

const APPROX_USD_RATES: Record<string, { rate: number; symbol: string }> = {
  GBP: { rate: 0.79, symbol: '£' },
  AED: { rate: 3.67, symbol: 'AED ' },
  SAR: { rate: 3.75, symbol: 'SAR ' },
  QAR: { rate: 3.64, symbol: 'QAR ' },
  OMR: { rate: 0.385, symbol: 'OMR ' },
  KWD: { rate: 0.31, symbol: 'KWD ' },
  BHD: { rate: 0.377, symbol: 'BHD ' },
  SGD: { rate: 1.35, symbol: 'S$' },
  MYR: { rate: 4.4, symbol: 'RM ' },
  EUR: { rate: 0.92, symbol: '€' },
  AUD: { rate: 1.54, symbol: 'A$' },
  CAD: { rate: 1.4, symbol: 'C$' },
  MVR: { rate: 15.4, symbol: 'Rf ' },
};

export function formatApproxLocal(usdAmount: number, posCurrencyCode: string): string {
  const entry = APPROX_USD_RATES[posCurrencyCode];
  if (!entry) return '';
  const est = Math.round(usdAmount * entry.rate);
  return ` (approx. ${entry.symbol}${est} est.)`;
}

export function getDisplayPlanPrice(
  planId: string,
  inrPrice: number,
  countryIso: string
): { currency: 'INR' | 'USD'; amount: number; formatted: string } {
  if (countryIso === 'IN') {
    return {
      currency: 'INR',
      amount: inrPrice,
      formatted: `₹${inrPrice.toLocaleString('en-IN')}`,
    };
  }
  const usd = USD_PLAN_PRICES[planId]?.price ?? 32;
  return {
    currency: 'USD',
    amount: usd,
    formatted: `$${usd} USD`,
  };
}
