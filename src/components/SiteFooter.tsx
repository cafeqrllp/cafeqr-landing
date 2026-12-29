import { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

interface SiteFooterProps {
  posLoginUrl: string;
  onOpenTerms: () => void;
}

const SOLUTIONS_LINKS: FooterLink[] = [
  { label: 'Restaurants & Dining', href: '/pos-for-restaurants/' },
  { label: 'Cafes & Quick Service', href: '/pos-for-cafes/' },
  { label: 'Tea Stalls & Chai Cafes', href: '/pos-for-tea-stalls-chai-cafes/' },
  { label: 'Cloud Kitchens', href: '/pos-for-cloud-kitchens/' },
  { label: 'Bakeries & Cake Studios', href: '/pos-for-bakeries/' },
  { label: 'Ice Cream & Dessert Parlors', href: '/pos-for-ice-cream-dessert-parlors/' },
  { label: 'Pizzerias & Italian Cafes', href: '/pos-for-pizzerias/' },
  { label: 'Food Trucks & Kiosks', href: '/pos-for-food-trucks/' },
  { label: 'Retail & General Stores', href: '/pos-for-retail-stores/' },
  { label: 'Grocery & Supermarkets', href: '/pos-for-grocery-supermarkets/' },
  { label: 'Fashion & Boutiques', href: '/pos-for-boutiques/' },
];

const COMPARE_LINKS: FooterLink[] = [
  { label: 'Small Business POS Guide', href: '/compare/small-business-pos/' },
  { label: 'CafeQR vs Loyverse', href: '/vs/loyverse/' },
  { label: 'CafeQR vs Square', href: '/vs/square/' },
  { label: 'CafeQR vs Toast', href: '/vs/toast/' },
  { label: 'CafeQR vs Petpooja', href: '/vs/petpooja/' },
  { label: 'CafeQR vs DotPe', href: '/vs/dotpe/' },
  { label: 'CafeQR vs Vyapar', href: '/vs/vyapar/' },
  { label: 'CafeQR vs Posist', href: '/vs/posist/' },
];

const PRODUCT_TOOLS_LINKS: FooterLink[] = [
  { label: 'Starter 58mm Thermal Kit', href: '#pricing' },
  { label: 'Pro 80mm Auto-Cutter Kit', href: '#pricing' },
  { label: 'Software Only License', href: '#pricing' },
  { label: 'Thermal Printer Guide', href: '/bluetooth-thermal-printer-billing/' },
  { label: 'KOT & Kitchen Display (KDS)', href: '/features/kot-kitchen-display-system/' },
  { label: 'Inventory & Recipe ERP', href: '/features/inventory-recipe-management/' },
  { label: 'Accounting, Khata & Expenses', href: '/features/accounting-khata-expense-tracking/' },
  { label: 'QR Menu & 0% Delivery', href: '/features/qr-menu-direct-delivery/' },
  { label: '0% Commission Calculator', href: '/tools/aggregator-commission-calculator/' },
  { label: 'GST & VAT PDF Invoice Maker', href: '/tools/gst-vat-bill-generator/' },
  { label: 'All POS Comparisons', href: '/compare/' },
  { label: 'Best POS Software 2027', href: '/blog/best-pos-billing-software-2026/' },
];

const REGION_LINKS: FooterLink[] = [
  { label: 'United Kingdom', href: '/pos-billing-software-uk/' },
  { label: 'United States', href: '/pos-billing-software-usa/' },
  { label: 'Dubai & UAE', href: '/pos-billing-software-dubai/' },
  { label: 'Singapore', href: '/pos-billing-software-singapore/' },
  { label: 'Malaysia', href: '/pos-billing-software-malaysia/' },
  { label: 'Saudi Arabia', href: '/pos-billing-software-saudi-arabia/' },
  { label: 'Kochi & Kerala', href: '/pos-billing-software-kochi/' },
  { label: 'Bangalore', href: '/pos-billing-software-bangalore/' },
  { label: 'Calicut', href: '/pos-billing-software-calicut/' },
  { label: 'Mumbai', href: '/pos-billing-software-mumbai/' },
  { label: 'Chennai', href: '/pos-billing-software-chennai/' },
  { label: 'Hyderabad', href: '/pos-billing-software-hyderabad/' },
  { label: 'Delhi NCR', href: '/pos-billing-software-delhi/' },
  { label: 'Pune', href: '/pos-billing-software-pune/' },
];

const SOCIAL_LINKS = [
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@Cafe_QR',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/cafe_qr_/',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61582602114493',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    label: 'Threads',
    href: 'https://www.threads.com/@cafe_qr_',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32l-1.757-1.18c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/cafe-qr/',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
];

export default function SiteFooter({ posLoginUrl, onOpenTerms }: SiteFooterProps) {
  const [openKey, setOpenKey] = useState<string | null>(null);

  const toggle = (key: string) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  const renderLinkColumn = (key: string, heading: string, links: FooterLink[], twoCol = false) => {
    const isOpen = openKey === key;
    return (
      <div className="border-b border-zinc-200/70 py-3.5 md:border-none md:py-0">
        <button
          type="button"
          onClick={() => toggle(key)}
          aria-expanded={isOpen}
          className="w-full flex items-center justify-between text-left text-xs font-bold text-zinc-900 uppercase tracking-wider md:cursor-default md:mb-4"
        >
          <span>{heading}</span>
          <ChevronDown
            className={`w-4 h-4 text-zinc-400 transition-transform duration-200 md:hidden ${isOpen ? 'rotate-180 text-primary' : ''}`}
          />
        </button>
        <ul
          className={`${isOpen ? 'mt-3' : 'hidden'} md:block ${
            twoCol ? 'grid grid-cols-2 gap-x-4 gap-y-2.5' : 'space-y-2.5'
          } text-xs font-medium`}
        >
          {links.map((item) => (
            <li key={item.href + item.label}>
              <a
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                onClick={item.onClick}
                className="text-zinc-600 hover:text-primary transition-colors block leading-snug"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  const companyOpen = openKey === 'company';

  return (
    <footer className="border-t border-zinc-200/80 pt-12 sm:pt-16 pb-24 sm:pb-12 px-4 sm:px-6 lg:px-8 text-zinc-600 text-sm bg-white/85 backdrop-blur-xl relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-0 md:gap-8 lg:gap-8 pb-4 md:pb-12 md:border-b md:border-zinc-200/70 text-left">
          {renderLinkColumn('solutions', 'Solutions', SOLUTIONS_LINKS)}
          {renderLinkColumn('compare', 'Compare POS', COMPARE_LINKS)}
          {renderLinkColumn('products', 'Products & Tools', PRODUCT_TOOLS_LINKS)}
          {renderLinkColumn('regions', 'Global & India Hubs', REGION_LINKS, true)}

          <div className="border-b border-zinc-200/70 py-3.5 md:border-none md:py-0">
            <button
              type="button"
              onClick={() => toggle('company')}
              aria-expanded={companyOpen}
              className="w-full flex items-center justify-between text-left text-xs font-bold text-zinc-900 uppercase tracking-wider md:cursor-default md:mb-4"
            >
              <span>Company &amp; Support</span>
              <ChevronDown
                className={`w-4 h-4 text-zinc-400 transition-transform duration-200 md:hidden ${companyOpen ? 'rotate-180 text-primary' : ''}`}
              />
            </button>
            <ul className={`${companyOpen ? 'mt-3' : 'hidden'} md:block space-y-2.5 text-xs font-medium`}>
              <li>
                <a href="#reviews" className="text-zinc-600 hover:text-primary transition-colors block">
                  5.0★ Google Verified Reviews
                </a>
              </li>
              <li>
                <a
                  href={posLoginUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('pos_login_click', { location: 'footer' })}
                  className="text-zinc-600 hover:text-primary transition-colors block"
                >
                  POS Cloud Merchant Login
                </a>
              </li>
              <li>
                <a href="#faq" className="text-zinc-600 hover:text-primary transition-colors block">
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <a href="tel:+917012120844" className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-primary transition-colors">
                  <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>+91 70121 20844</span>
                </a>
              </li>
              <li>
                <a href="mailto:support@cafeqr.in" className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-primary transition-colors">
                  <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>support@cafeqr.in</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-1.5 text-zinc-500">
                <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span>Thrissur, Kerala, India</span>
              </li>
              <li>
                <a href="/about/" className="text-zinc-600 hover:text-primary transition-colors block">
                  About CafeQR
                </a>
              </li>
              <li>
                <a href="/partners/" className="text-zinc-600 hover:text-primary transition-colors block">
                  Dealer &amp; Partner Program
                </a>
              </li>
              <li>
                <a href="/privacy-policy/" className="text-zinc-600 hover:text-primary transition-colors block">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="#terms"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenTerms();
                  }}
                  className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-primary transition-colors"
                >
                  <Shield className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>Terms &amp; Refund Policy</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Sub-footer with safe clearance on right for FloatingWhatsApp FAB */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-7 sm:pr-56 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <picture>
                <source srcSet="/logo-sm.webp" type="image/webp" />
                <img src="/logo.png" alt="CafeQR POS & ERP Logo" width={32} height={32} className="w-8 h-8 object-contain rounded-md" />
              </picture>
              <div className="flex flex-col leading-none text-left">
                <span className="font-extrabold tracking-[-0.03em] text-[#0F172A] text-[18px]">CafeQR</span>
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#C2410C] mt-[2px]">
                  POS &amp; ERP
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2" aria-label="CafeQR social media profiles">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow CafeQR on ${social.label}`}
                  title={social.label}
                  onClick={() => trackEvent('social_profile_click', { platform: social.label.toLowerCase() })}
                  className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200/80 text-zinc-600 hover:text-primary hover:bg-orange-50 hover:border-orange-200 flex items-center justify-center transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-zinc-600 text-left sm:text-right">
            <span>© {new Date().getFullYear()} CafeQR LLP · A SharpINtell Company</span>
            <span className="text-zinc-400 hidden sm:inline" aria-hidden="true">•</span>
            <span className="text-zinc-600">Built for Hospitality &amp; Retail Worldwide</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
