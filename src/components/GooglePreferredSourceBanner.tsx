import { useState } from 'react';
import { X, Sparkles, ChevronRight } from 'lucide-react';

export default function GooglePreferredSourceBanner() {
  const [dismissedInSession, setDismissedInSession] = useState(false);

  const handleDismiss = () => {
    setDismissedInSession(true);
    try {
      localStorage.setItem('cafeqr_promo_banner_dismissed', 'true');
      document.documentElement.classList.add('promo-dismissed');
    } catch {
      // Ignore localStorage errors
    }
  };

  if (dismissedInSession) return null;

  return (
    <div
      data-promo-banner=""
      className="relative z-[60] bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 text-white shadow-md text-xs sm:text-sm border-b border-zinc-700/50"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2">
        <a
          href="#contact-demo"
          className="flex-1 min-w-0 flex items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm font-medium text-zinc-100 hover:text-white transition-colors truncate"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0 fill-primary text-primary" />
          <span className="truncate">
            <strong className="font-bold text-white">Live Demo + Free Menu Setup</strong> on any device
          </span>
          <span className="hidden sm:inline-flex items-center gap-0.5 text-primary font-bold ml-1 shrink-0">
            See Plans <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </a>
        <button
          onClick={handleDismiss}
          aria-label="Dismiss banner"
          className="p-1 shrink-0 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
