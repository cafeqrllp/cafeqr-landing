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
  { label: '0% Commission Calculator', href: '/tools/aggregator-commission-calculator/' },
  { label: 'GST & VAT PDF Invoice Maker', href: '/tools/gst-vat-bill-generator/' },
  { label: 'All POS Comparisons', href: '/compare/' },
  { label: 'Best POS Software 2026', href: '/blog/best-pos-billing-software-2026/' },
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-7 sm:pr-56 text-xs text-zinc-500">
          <div className="flex items-center gap-2.5">
            <picture>
              <source srcSet="/logo-sm.webp" type="image/webp" />
              <img src="/logo.png" alt="Cafe QR Logo" width={28} height={27} className="w-7 h-7 object-contain rounded-md" />
            </picture>
            <span className="font-bold text-zinc-800 text-sm">Cafe QR POS System</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-zinc-600 text-left sm:text-right">
            <span>© {new Date().getFullYear()} Cafe QR. All rights reserved.</span>
            <span className="text-zinc-400 hidden sm:inline" aria-hidden="true">•</span>
            <span className="text-zinc-600">Built for Hospitality &amp; Retail Worldwide</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
