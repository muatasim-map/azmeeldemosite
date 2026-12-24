import React, { Suspense, useEffect, useState } from 'react';
import {
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Menu,
  X,
  Mail,
  SlidersHorizontal,
  ArrowRight,
  Briefcase,
  Home,
  Luggage,
  Compass,
  Globe2,
  Download,
  RefreshCw,
} from 'lucide-react';
import { WhatsAppIcon } from './TravelSvgArt';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const PREFS_KEY = 'azmeel_prefs_v1';

function readInitialLang(): 'en' | 'ar' {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return 'en';
    const parsed = JSON.parse(raw) as { lang?: string };
    return parsed?.lang === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}
import { useStore } from '../context/StoreContext';
import { safeExternalUrl } from '../utils/urlAndText';
import { ErrorBoundary } from './ErrorBoundary';
import { QuickContactModal } from './QuickContactModal';

const TravelAssistantWidget = React.lazy(() =>
  import('./assistant/TravelAssistantWidget').then((m) => ({ default: m.TravelAssistantWidget }))
);

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { publicState, nav, navigate, openContact, demoModeEnabled } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>(() => readInitialLang());
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installDismissed, setInstallDismissed] = useState(false);
  const [swWaiting, setSwWaiting] = useState<ServiceWorker | null>(null);
  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      const existing = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({ ...existing, lang }));
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('azmeel-lang-change', { detail: { lang } }));
  }, [lang]);

  useEffect(() => {
    const onInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onSwUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ worker?: ServiceWorker }>).detail;
      if (detail?.worker) setSwWaiting(detail.worker);
    };
    const onControllerChange = () => {
      window.location.reload();
    };
    window.addEventListener('beforeinstallprompt', onInstallPrompt);
    window.addEventListener('azmeel-sw-update', onSwUpdate);
    navigator.serviceWorker?.addEventListener('controllerchange', onControllerChange);
    return () => {
      window.removeEventListener('beforeinstallprompt', onInstallPrompt);
      window.removeEventListener('azmeel-sw-update', onSwUpdate);
      navigator.serviceWorker?.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') setInstallPrompt(null);
    else setInstallDismissed(true);
  };

  const handleTabClick = (screen: 'home' | 'packages' | 'destinations' | 'customized') => {
    if (nav.screen === screen) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate(screen);
    }
  };

  const visibleNav = [...publicState.navItems]
    .filter((i) => i.visible)
    .sort((a, b) => a.order - b.order);

  const isActive = (targetScreen: string, targetParam?: string) => {
    if (nav.screen !== targetScreen) return false;
    if (targetParam) return nav.param === targetParam;
    return true;
  };

  const footerDestinations = [...publicState.destinations]
    .filter((d) => d.status === 'Published')
    .sort((a, b) => (a.topCityOrder || 99) - (b.topCityOrder || 99))
    .slice(0, 5);

  const activeServices = publicState.services.filter((s) => s.pageActive && s.status !== 'Draft' && s.status !== 'Archived');
  const corporateLoginHref = safeExternalUrl(publicState.settings.corporateLoginUrl);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FA] text-[#0F172A]">
      <header className="sticky top-0 z-40 bg-white/97 backdrop-blur-md border-b border-[#CBD5E1]/90 shadow-xs">
        {/* Clean Commercial Utility Contact Bar */}
        <div className="bg-[#0E2247] text-[#F8FAFC]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4 text-[11px] sm:text-xs">
            <div className="flex items-center gap-5 min-w-0">
              <span className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap shrink-0">
                <MapPin className="w-3.5 h-3.5 text-[#F58A27]" aria-hidden="true" />
                {publicState.settings.officeCities}
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-white/75 whitespace-nowrap shrink-0">
                <Clock className="w-3.5 h-3.5 text-[#F58A27]" aria-hidden="true" />
                {publicState.settings.hours}
              </span>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <button
                onClick={() => openContact('Phone Inquiry')}
                className="inline-flex items-center gap-1.5 font-mono tabular-nums text-white hover:text-[#F58A27] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                {publicState.settings.phone}
              </button>
              <button
                onClick={() => openContact('WhatsApp Support')}
                className="hidden sm:inline-flex items-center gap-1.5 font-semibold text-[#4ADE80] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                {isAr ? 'واتساب' : 'WhatsApp'}
              </button>
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/12 hover:bg-white/22 text-white text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
                aria-label="Toggle language"
              >
                <Globe2 className="w-3 h-3 text-[#F58A27]" aria-hidden="true" />
                <span>{isAr ? 'EN' : 'العربية'}</span>
              </button>
              {installPrompt && !installDismissed && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F58A27] hover:bg-[#e07918] text-white text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3 h-3" aria-hidden="true" />
                  <span>{isAr ? 'تثبيت' : 'Install App'}</span>
                </button>
              )}
              <span className="hidden md:inline-block w-px h-3.5 bg-white/20" aria-hidden="true" />
              {corporateLoginHref ? (
                <a
                  href={corporateLoginHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:inline-flex items-center gap-1.5 font-semibold text-white/90 hover:text-[#F58A27] transition-colors whitespace-nowrap"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#F58A27]" aria-hidden="true" />
                  Corporate Login
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => openContact('Corporate Login Assistance')}
                  className="hidden md:inline-flex items-center gap-1.5 font-semibold text-white/90 hover:text-[#F58A27] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#F58A27]" aria-hidden="true" />
                  Corporate Login
                </button>
              )}
              {demoModeEnabled && (
                <button
                  type="button"
                  onClick={() => navigate('cms-dashboard')}
                  aria-label="Open Azmeel CMS Demo"
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3 text-[#F58A27]" aria-hidden="true" />
                  CMS Demo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('home')}
            className="shrink-0 flex items-center cursor-pointer focus-visible:outline-[#1A438B]"
            aria-label="Azmeel Travels Home"
          >
            <img
              src="/azmeel-logo.svg"
              alt="Flyazmeel — Azmeel Travels"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </button>

          <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Main navigation">
            {visibleNav.map((item) => {
              const active =
                item.targetScreen === 'destinations'
                  ? nav.screen === 'destinations' || nav.screen === 'destination'
                  : isActive(item.targetScreen, item.targetParam);
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.targetScreen, item.targetParam)}
                  className={`text-[13px] xl:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                    active
                      ? 'text-[#1A438B] border-[#F58A27]'
                      : 'text-[#334155] border-transparent hover:text-[#1A438B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate('customized')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1A438B] hover:bg-[#0E2247] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              {isAr ? 'خطط رحلتك' : 'Plan a Trip'}
            </button>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-[#0F172A] hover:bg-[#EEF2F7] transition-colors cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#CBD5E1] bg-white px-4 py-3 space-y-1 animate-fade-in">
            {visibleNav.map((item) => {
              const active =
                item.targetScreen === 'destinations'
                  ? nav.screen === 'destinations' || nav.screen === 'destination'
                  : isActive(item.targetScreen, item.targetParam);
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.targetScreen, item.targetParam);
                    setMobileOpen(false);
                  }}
                  className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EBF1FA] text-[#1A438B]'
                      : 'text-[#334155] hover:bg-[#F4F6FA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-2 mt-2 border-t border-[#E2E8F0] grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  navigate('customized');
                  setMobileOpen(false);
                }}
                className="px-3 py-2.5 text-xs font-bold text-white bg-[#1A438B] rounded-lg cursor-pointer"
              >
                {isAr ? 'خطط رحلة مخصصة' : 'Plan a Custom Trip'}
              </button>
              <button
                onClick={() => {
                  openContact('Mobile Menu Support');
                  setMobileOpen(false);
                }}
                className="px-3 py-2.5 text-xs font-bold text-white bg-[#15803D] rounded-lg cursor-pointer"
              >
                {isAr ? 'دعم واتساب' : 'WhatsApp Support'}
              </button>
              {corporateLoginHref ? (
                <a
                  href={corporateLoginHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-[#0E2247] bg-[#F4F6FA] border border-[#CBD5E1] rounded-lg"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#F58A27]" aria-hidden="true" />
                  Corporate Login
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    openContact('Corporate Login Assistance');
                    setMobileOpen(false);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-[#0E2247] bg-[#F4F6FA] border border-[#CBD5E1] rounded-lg cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#F58A27]" aria-hidden="true" />
                  Corporate Login
                </button>
              )}
              {demoModeEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    navigate('cms-dashboard');
                    setMobileOpen(false);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#0E2247] rounded-lg cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#F58A27]" aria-hidden="true" />
                  CMS Demo
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Clean Commercial Footer (no CMS indicators or links) */}
      <footer id="assistance" className="bg-[#0E2247] text-[#F8FAFC]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          <div className="space-y-4">
            <img
              src="/azmeel-logo-white.svg"
              alt="Flyazmeel — Azmeel Travels"
              className="h-9 w-auto object-contain"
            />
            <p className="text-sm text-white/75 leading-relaxed">
              {publicState.settings.tagline}
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-white/70">
              <MapPin className="w-4 h-4 text-[#F58A27] shrink-0" />
              <span>{publicState.settings.officeCities}</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-4">{isAr ? 'خدمات السفر' : 'Travel Services'}</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {activeServices.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => navigate('service', s.slug)}
                    className="hover:text-[#F58A27] transition-colors cursor-pointer"
                  >
                    {s.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => navigate('customized')}
                  className="hover:text-[#F58A27] transition-colors cursor-pointer"
                >
                  Customized Holidays
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-4">{isAr ? 'الوجهات الشائعة' : 'Popular Destinations'}</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {footerDestinations.map((d) => (
                <li key={d.id}>
                  <button
                    onClick={() => navigate('destination', d.slug)}
                    className="hover:text-[#F58A27] transition-colors cursor-pointer"
                  >
                    {d.name}, {d.country}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => navigate('destinations')}
                  className="inline-flex items-center gap-1 text-[#F58A27] hover:text-white font-semibold transition-colors cursor-pointer"
                >
                  Explore all destinations
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-4">Direct Travel Desk</h3>
            <div className="space-y-3 text-sm text-white/80">
              <button
                onClick={() => openContact('Phone Inquiry')}
                className="flex items-center gap-2 font-mono tabular-nums text-xs hover:text-[#F58A27] transition-colors cursor-pointer"
              >
                <Phone className="w-4 h-4 text-[#F58A27] shrink-0" />
                <span>{publicState.settings.phone}</span>
              </button>
              <button
                onClick={() => openContact('WhatsApp Support')}
                className="flex items-center gap-2 font-mono tabular-nums text-xs hover:text-[#4ADE80] transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <span>{publicState.settings.whatsapp}</span>
              </button>
              <button
                onClick={() => openContact('Email Inquiry')}
                className="flex items-center gap-2 text-xs hover:text-[#F58A27] transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4 text-[#F58A27] shrink-0" />
                <span>{publicState.settings.email}</span>
              </button>
              <div className="pt-2">
                <button
                  onClick={() => openContact('Trip Planning Assistance')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  {isAr ? 'اطلب اتصالاً' : 'Request a Callback'}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 pb-20 lg:pb-0">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
            <span>{publicState.settings.footerCopyright}</span>
            <span>{publicState.settings.hours}</span>
          </div>
        </div>
      </footer>

      {/* Native-style Mobile / PWA Bottom Tab Bar */}
      <nav
        aria-label={isAr ? 'التنقل السريع' : 'Quick navigation'}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/97 backdrop-blur-md border-t border-[#CBD5E1] shadow-[0_-4px_20px_rgba(14,34,71,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {[
            { id: 'home' as const, label: isAr ? 'الرئيسية' : 'Home', icon: Home },
            { id: 'packages' as const, label: isAr ? 'الباقات' : 'Packages', icon: Luggage },
            { id: 'destinations' as const, label: isAr ? 'الوجهات' : 'Explore', icon: Compass },
            { id: 'customized' as const, label: isAr ? 'مخصصة' : 'Custom', icon: SlidersHorizontal },
          ].map((tab) => {
            const active = nav.screen === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors cursor-pointer ${
                  active ? 'text-[#1A438B]' : 'text-[#64748B] hover:text-[#0E2247]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-[#F58A27]"
                  />
                )}
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => openContact('WhatsApp Support')}
            className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-[#15803D] hover:text-[#166534] transition-colors cursor-pointer"
          >
            <WhatsAppIcon className="w-5 h-5" />
            <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
          </button>
        </div>
      </nav>

      {/* Service Worker Update Toast */}
      {swWaiting && (
        <div className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#0E2247] text-white text-xs font-semibold shadow-2xl border border-white/15">
          <span>{isAr ? 'يتوفر تحديث جديد' : 'New version available'}</span>
          <button
            type="button"
            onClick={() => swWaiting.postMessage({ type: 'SKIP_WAITING' })}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white font-bold cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            <span>{isAr ? 'تحديث' : 'Refresh'}</span>
          </button>
        </div>
      )}

      <QuickContactModal />

      {/* Floating bottom-right Azmeel AI Travel Assistant (lazy-loaded) */}
      <ErrorBoundary compact fallbackTitle="AI Assistant unavailable">
        <Suspense fallback={null}>
          <TravelAssistantWidget />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
