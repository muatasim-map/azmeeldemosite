import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ChevronLeft,
  ChevronRight,
  Plane,
  Building2,
  Luggage,
  FileCheck2,
  CarFront,
  Ship,
  ArrowRight,
  Phone,
  MapPin,
  Pause,
  Play,
  ShieldCheck,
  Headphones,
  Award,
  Globe2,
  Compass,
  Clock,
  Calendar,
  Mail,
  Search,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from '../../components/SmartImage';
import { GuideReaderModal } from '../../components/GuideReaderModal';
import { EmptyTravelIllustration, TravelBannerWatermark, WhatsAppIcon } from '../../components/TravelSvgArt';
import {
  ChapterRail,
  CursorLens,
  DestinationMarquee,
  IntroCurtain,
  MagneticWrap,
} from '../../components/AwwwardsHomepageFx';
import { IMG } from '../../data/seed';
import { HolidayPackage, ScreenId, SeasonalOffer, TravelGuidePost } from '../../types';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const CONTAINER = 'max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8';

function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  tone = 'light',
  extraControls,
}: {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'light' | 'dark';
  extraControls?: React.ReactNode;
}) {
  const isDark = tone === 'dark';
  return (
    <div data-gsap="reveal" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-8">
      <div className="max-w-2xl">
        <div className="overflow-hidden">
          <h2
            data-gsap="mask-line"
            className={`text-2xl sm:text-[32px] font-bold tracking-[-0.015em] leading-[1.15] ${
              isDark ? 'text-white' : 'text-[#0E2247]'
            }`}
          >
            {title}
          </h2>
        </div>
        <p
          className={`text-sm sm:text-[15px] mt-1.5 leading-relaxed ${
            isDark ? 'text-white/80' : 'text-[#475569]'
          }`}
        >
          {subtitle}
        </p>
      </div>

      {(actionLabel || extraControls) && (
        <div className="flex items-center gap-4 shrink-0">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isDark
                  ? 'px-4 py-2 rounded-lg bg-white/12 hover:bg-white/22 text-white border border-white/20 text-xs font-bold'
                  : 'text-[#1A438B] hover:text-[#F58A27]'
              }`}
            >
              <span>{actionLabel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          {extraControls}
        </div>
      )}
    </div>
  );
}

function CarouselSection({
  title,
  subtitle,
  actionLabel,
  onAction,
  ariaLabel,
  children,
}: {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const checkScroll = () => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 6);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 6);
  };

  useEffect(() => {
    checkScroll();
    const id = window.setTimeout(checkScroll, 60);
    window.addEventListener('resize', checkScroll);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('resize', checkScroll);
    };
  }, [children]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.78, 300);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const hasOverflow = canPrev || canNext;

  return (
    <div role="region" aria-label={ariaLabel}>
      <SectionHeader
        title={title}
        subtitle={subtitle}
        actionLabel={actionLabel}
        onAction={onAction}
        extraControls={
          hasOverflow ? (
            <div className="hidden sm:flex items-center gap-1.5 pl-4 border-l border-[#CBD5E1]">
              <button
                type="button"
                onClick={() => scrollByDir(-1)}
                disabled={!canPrev}
                aria-label={`Scroll ${ariaLabel} previous`}
                className="w-9 h-9 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#1A438B] hover:text-[#1A438B] disabled:opacity-35 disabled:hover:border-[#CBD5E1] disabled:hover:text-[#0E2247] text-[#0E2247] flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollByDir(1)}
                disabled={!canNext}
                aria-label={`Scroll ${ariaLabel} next`}
                className="w-9 h-9 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#1A438B] hover:text-[#1A438B] disabled:opacity-35 disabled:hover:border-[#CBD5E1] disabled:hover:text-[#0E2247] text-[#0E2247] flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : null
        }
      />

      <div
        ref={ref}
        onScroll={checkScroll}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2"
      >
        {children}
      </div>
    </div>
  );
}

const serviceIconBySlug: Record<string, React.ComponentType<{ className?: string }>> = {
  flights: Plane,
  hotels: Building2,
  'visa-assistance': FileCheck2,
  idp: CarFront,
  cruises: Ship,
};

const serviceSubtitleBySlug: Record<string, string> = {
  flights: 'Global routes',
  hotels: 'Curated stays',
  'visa-assistance': 'Embassy prep',
  idp: 'Driving permits',
  cruises: 'Sea voyages',
};

const collectionTaglines: Record<string, string> = {
  Family: 'Connecting suites & relaxed pacing',
  Honeymoon: 'Private villas & scenic escapes',
  'City Break': 'Direct flights & central stays',
  Luxury: 'Bespoke comfort & private transfers',
  Adventure: 'Mountains, trails & outdoor air',
  Winter: 'Snow peaks & cool-season retreats',
};

export function HomeScreen() {
  const { publicState, navigate, openContact } = useStore();

  const enabledCampaigns = useMemo(
    () =>
      [...publicState.campaigns]
        .filter((c) => c.enabled && c.status !== 'Draft' && c.status !== 'Archived')
        .sort((a, b) => a.priority - b.priority),
    [publicState.campaigns]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [destRegion, setDestRegion] = useState<'All' | 'Europe' | 'Middle East' | 'Asia' | 'Caucasus'>('All');
  const [selectedCityIdx, setSelectedCityIdx] = useState(0);
  const [activeGuide, setActiveGuide] = useState<TravelGuidePost | null>(null);
  const [quickQuery, setQuickQuery] = useState('');
  const [quickFocused, setQuickFocused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const destRailRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);

  const activeIndex = enabledCampaigns.length > 0 ? slideIdx % enabledCampaigns.length : 0;

  useEffect(() => {
    if (paused || enabledCampaigns.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % enabledCampaigns.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, enabledCampaigns.length]);

  const orderedSections = useMemo(
    () => [...publicState.homepageSections].filter((s) => s.visible).sort((a, b) => a.order - b.order),
    [publicState.homepageSections]
  );

  // Bold cinematic GSAP + ScrollTrigger choreography (respects prefers-reduced-motion)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Hairline scroll progress bar
        gsap.fromTo(
          '[data-gsap="scroll-progress"]',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: homeRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.15,
            },
          }
        );

        // 2. Hero continuous scroll-scrubbed parallax
        const heroMedia = gsap.utils.toArray<HTMLElement>('[data-gsap="hero-parallax"]');
        if (heroMedia.length > 0) {
          gsap.to(heroMedia, {
            yPercent: 14,
            scale: 1.05,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-gsap="hero-section"]',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        // 3. Masked line rises on section headers (Act 3 editorial choreography)
        gsap.utils.toArray<HTMLElement>('[data-gsap="mask-line"]').forEach((el) => {
          gsap.from(el, {
            yPercent: 108,
            opacity: 0,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top 88%',
              once: true,
            },
          });
        });

        // 3b. Clip-path curtain reveals on flagship editorial photography
        gsap.utils.toArray<HTMLElement>('[data-gsap="clip-reveal"]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0 0 100% 0)' },
            {
              clipPath: 'inset(0 0 0% 0)',
              duration: 0.95,
              ease: 'power3.inOut',
              clearProps: 'clipPath',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });

        // 3c. Generic editorial block reveals
        gsap.utils.toArray<HTMLElement>('[data-gsap="reveal"]').forEach((el) => {
          gsap.from(el, {
            y: 28,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          });
        });

        // 4. Rippling staggered card reveals via ScrollTrigger.batch
        const cards = gsap.utils.toArray<HTMLElement>('[data-gsap="card"]');
        if (cards.length > 0) {
          gsap.set(cards, { opacity: 0, y: 40, scale: 0.97 });
          ScrollTrigger.batch(cards, {
            start: 'top 88%',
            interval: 0.08,
            batchMax: 4,
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.72,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                overwrite: true,
              }),
          });
        }

        // 5. Continuous scrubbed depth parallax on feature banners & stage images
        gsap.utils.toArray<HTMLElement>('[data-gsap="parallax-media"]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -8, scale: 1.12 },
            {
              yPercent: 8,
              scale: 1.12,
              ease: 'none',
              scrollTrigger: {
                trigger: el.parentElement || el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: homeRef, dependencies: [orderedSections.length], revertOnUpdate: true }
  );

  const publishedPackages = useMemo(
    () => publicState.packages.filter((p) => p.status === 'Published'),
    [publicState.packages]
  );

  const publishedDestinations = useMemo(
    () => publicState.destinations.filter((d) => d.status === 'Published'),
    [publicState.destinations]
  );

  const topCities = useMemo(
    () =>
      [...publishedDestinations]
        .filter((d) => d.isTopCity)
        .sort((a, b) => (a.topCityOrder || 99) - (b.topCityOrder || 99)),
    [publishedDestinations]
  );

  const safeCityIdx = topCities.length > 0 ? selectedCityIdx % topCities.length : 0;
  const activeCity = topCities[safeCityIdx];

  const publishedOffers = useMemo(
    () => publicState.offers.filter((o) => o.status === 'Published'),
    [publicState.offers]
  );

  const publishedGuides = useMemo(
    () => publicState.guides.filter((g) => g.status === 'Published'),
    [publicState.guides]
  );

  // Dynamic shortcut bar including Flights, Hotels, Holidays, Customized, Visas, Driving Permits & Cruises (when enabled)
  const serviceShortcuts = useMemo(() => {
    const activeSvcs = publicState.services
      .filter((s) => s.pageActive && s.showOnHomepage && s.status !== 'Draft' && s.status !== 'Archived');

    const mapSvc = (slug: string) => {
      const s = activeSvcs.find((x) => x.slug === slug);
      if (!s) return null;
      return {
        key: s.id,
        label: s.slug === 'idp' ? 'Driving Permits' : s.slug === 'visa-assistance' ? 'Visas' : s.name,
        desc: serviceSubtitleBySlug[s.slug] || s.shortTitle,
        icon: serviceIconBySlug[s.slug] || Globe2,
        screen: 'service' as ScreenId,
        param: s.slug as string | undefined,
      };
    };

    const items: {
      key: string;
      label: string;
      desc: string;
      icon: React.ComponentType<{ className?: string }>;
      screen: ScreenId;
      param?: string;
    }[] = [];

    const flights = mapSvc('flights');
    const hotels = mapSvc('hotels');
    const visas = mapSvc('visa-assistance');
    const idp = mapSvc('idp');
    const cruises = mapSvc('cruises');
    const hasCruisePkg = publishedPackages.some((p) => p.isCruise);

    if (flights) items.push(flights);
    if (hotels) items.push(hotels);
    items.push({
      key: 'shortcuts-holidays',
      label: 'Holidays',
      desc: `${publishedPackages.filter((p) => !p.isCruise).length} itineraries`,
      icon: Luggage,
      screen: 'packages',
      param: undefined,
    });
    items.push({
      key: 'shortcuts-customized',
      label: 'Customized',
      desc: 'Tailor-made trips',
      icon: Compass,
      screen: 'customized',
      param: undefined,
    });
    if (visas) items.push(visas);
    if (idp) items.push(idp);
    if (cruises && hasCruisePkg) items.push(cruises);

    // Include any additional custom active CMS services
    const handled = new Set(['flights', 'hotels', 'visa-assistance', 'idp', 'cruises']);
    for (const extra of activeSvcs) {
      if (!handled.has(extra.slug)) {
        items.push({
          key: extra.id,
          label: extra.name,
          desc: extra.shortTitle,
          icon: serviceIconBySlug[extra.slug] || Globe2,
          screen: 'service',
          param: extra.slug,
        });
      }
    }

    return items;
  }, [publicState.services, publishedPackages]);

  // Derived strictly from published non-cruise packages in CMS
  const travelerStyles = useMemo(() => {
    const order: HolidayPackage['collection'][] = [
      'Family',
      'Honeymoon',
      'City Break',
      'Luxury',
      'Adventure',
      'Winter',
    ];
    const groups = new Map<string, HolidayPackage[]>();
    for (const pkg of publishedPackages) {
      const list = groups.get(pkg.collection) || [];
      list.push(pkg);
      groups.set(pkg.collection, list);
    }

    return order
      .filter((col) => (groups.get(col) || []).length > 0)
      .map((col) => {
        const list = groups.get(col)!;
        const sample = list.find((p) => p.coverImage) || list[0];
        return {
          key: col,
          label:
            col === 'Family'
              ? 'Family Holidays'
              : col === 'Honeymoon'
              ? 'Honeymoon Escapes'
              : col === 'City Break'
              ? 'City Breaks'
              : `${col} Travel`,
          desc: collectionTaglines[col] || `${list.length} curated options`,
          count: list.length,
          img: sample?.coverImage || IMG.customPlanning,
          onClick: () => navigate('packages', col),
        };
      });
  }, [publishedPackages, navigate]);

  const countPackagesForDestination = (name: string, country: string) => {
    const n = name.toLowerCase();
    const c = country.toLowerCase();
    return publishedPackages.filter(
      (p) =>
        p.destination.toLowerCase().includes(n) ||
        p.title.toLowerCase().includes(n) ||
        p.country.toLowerCase() === c
    ).length;
  };

  const renderPackageCard = (pkg: HolidayPackage) => (
    <button
      key={pkg.id}
      type="button"
      data-gsap="card"
      data-cursor="View Trip"
      onClick={() => navigate('package-detail', pkg.slug)}
      className="card-lift w-[292px] sm:w-[316px] shrink-0 snap-start group bg-white rounded-2xl overflow-hidden text-left shadow-xs hover:shadow-xl ring-1 ring-[#E2E8F0] hover:ring-[#1A438B]/40 cursor-pointer flex flex-col"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#E2E8F0]">
        <SmartImage
          src={pkg.coverImage}
          alt={pkg.title}
          className="media-zoom w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B3A]/65 via-transparent to-black/10 opacity-85" />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider text-[#0E2247] shadow-xs">
          {pkg.collection}
        </span>
        <div className="absolute bottom-3 left-3.5 text-white text-xs font-semibold flex items-center gap-1.5 drop-shadow-xs">
          <MapPin className="w-3.5 h-3.5 text-[#F58A27] shrink-0" aria-hidden="true" />
          <span>{pkg.country}</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 text-xs text-[#64748B] mb-2">
          <Clock className="w-3.5 h-3.5 text-[#0E7490] shrink-0" aria-hidden="true" />
          <span className="font-mono tabular-nums">
            {pkg.nights} Nights / {pkg.days} Days
          </span>
        </div>

        <h3 className="text-[17px] font-bold text-[#0E2247] group-hover:text-[#1A438B] transition-colors mb-1.5 leading-snug line-clamp-1">
          {pkg.title}
        </h3>
        <p className="text-sm text-[#475569] line-clamp-2 leading-relaxed mb-5 flex-1">{pkg.summary}</p>

        <div className="pt-3.5 border-t border-[#E2E8F0] flex items-end justify-between gap-3">
          {pkg.showPrice === false ? (
            <div>
              <div className="text-[11px] text-[#64748B]">Tailored quotation</div>
              <div className="text-sm font-bold text-[#0E7490] mt-0.5">Request a Quote</div>
            </div>
          ) : (
            <div>
              <div className="text-[11px] text-[#64748B]">Starting from</div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#0E2247] leading-tight mt-0.5">
                SAR {pkg.startingPriceSAR.toLocaleString()}
              </div>
            </div>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A438B] group-hover:text-[#F58A27] transition-colors pb-0.5 shrink-0">
            View Trip
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </span>
        </div>
      </div>
    </button>
  );

  const renderOfferOverlayCard = (o: SeasonalOffer, tall = false) => (
    <button
      key={o.id}
      type="button"
      data-gsap="card"
      data-cursor="View Offer"
      onClick={() => navigate(o.targetScreen, o.targetParam)}
      className={`card-lift group relative ${
        tall ? 'min-h-[340px] sm:min-h-[420px]' : 'min-h-[200px] sm:min-h-[220px]'
      } w-full rounded-2xl overflow-hidden text-left cursor-pointer shadow-sm hover:shadow-xl ring-1 ring-[#E2E8F0]/60`}
    >
      <SmartImage
        src={o.image}
        alt={o.title}
        className="media-zoom w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#08152E]/94 via-[#0E2247]/40 to-black/10" />
      <div className={`absolute bottom-0 left-0 right-0 ${tall ? 'p-6 sm:p-8' : 'p-5 sm:p-6'} text-white`}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#FBBF24] mb-1.5">
          {o.badge && <span>{o.badge}</span>}
          {o.badge && <span aria-hidden="true">·</span>}
          <span className="font-mono tabular-nums">{o.priceHint}</span>
        </div>
        <h3 className={`${tall ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'} font-bold leading-snug mb-1.5`}>
          {o.title}
        </h3>
        <p className={`${tall ? 'text-sm max-w-lg mb-4' : 'text-xs line-clamp-2 mb-3'} text-white/85 leading-relaxed`}>
          {o.subtitle}
        </p>
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white group-hover:text-[#FBBF24] transition-colors">
          View Offer
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
        </span>
      </div>
    </button>
  );

  const chapterLabels: Record<string, string> = {
    hero: 'Start',
    popular_packages: 'Packages',
    special_offers: 'Offers',
    destinations: 'Regions',
    top_cities: 'Cities',
    customized_banner: 'Custom',
    cruises: 'Cruises',
    travel_guides: 'Guides',
  };
  const chapters = orderedSections
    .filter((s) => Boolean(chapterLabels[s.key]))
    .map((s) => ({ id: `chapter-${s.key}`, label: chapterLabels[s.key] }));

  return (
    <div ref={homeRef} className="bg-[#F4F6FA] relative">
      {/* Act 1: One-time luxury editorial intro curtain */}
      <IntroCurtain preloadSrc={enabledCampaigns[0]?.image} />
      {/* Act 2 & 4: Desktop magnetic cursor pill (pointer: fine only) */}
      <CursorLens />
      {/* Minimal vertical hairline chapter rail (xl+) */}
      <ChapterRail chapters={chapters} />
      {/* Hairline scroll-progress indicator */}
      <div
        data-gsap="scroll-progress"
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2.5px] origin-left scale-x-0 pointer-events-none bg-gradient-to-r from-[#1A438B] via-[#0E7490] to-[#F58A27]"
      />
      {orderedSections.map((section) => {
        /* -----------------------------------------------------------
         * 1. SEASONAL HERO CAROUSEL
         * ----------------------------------------------------------- */
        if (section.key === 'hero' && enabledCampaigns.length > 0) {
          return (
            <section
              key={section.id}
              id="chapter-hero"
              data-gsap="hero-section"
              aria-roledescription="carousel"
              aria-label="Featured seasonal campaigns"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft')
                  setSlideIdx((i) => (i - 1 + enabledCampaigns.length) % enabledCampaigns.length);
                if (e.key === 'ArrowRight')
                  setSlideIdx((i) => (i + 1) % enabledCampaigns.length);
              }}
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const delta = e.changedTouches[0].clientX - touchStartX.current;
                if (Math.abs(delta) > 45) {
                  setSlideIdx((i) =>
                    delta < 0
                      ? (i + 1) % enabledCampaigns.length
                      : (i - 1 + enabledCampaigns.length) % enabledCampaigns.length
                  );
                }
                touchStartX.current = null;
              }}
              tabIndex={0}
              className="group/hero relative h-[430px] sm:h-[480px] lg:h-[520px] xl:h-[550px] w-full overflow-hidden bg-[#0E2247] focus:outline-none"
            >
              {enabledCampaigns.map((camp, idx) => {
                const isActive = idx === activeIndex;
                const isArtwork = camp.mode === 'artwork';
                const scrim =
                  camp.overlayTone === 'teal'
                    ? 'from-[#062C3B]/92 via-[#0E556B]/58 to-transparent'
                    : camp.overlayTone === 'charcoal'
                    ? 'from-[#0B1220]/92 via-[#0F172A]/55 to-transparent'
                    : 'from-[#0B1B3A]/92 via-[#0E2247]/55 to-transparent';

                return (
                  <div
                    key={camp.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <div data-gsap="hero-parallax" className="absolute inset-0 will-change-transform">
                      <SmartImage
                        src={camp.image}
                        alt={camp.artworkAlt || camp.headline}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        className={`w-full h-full object-cover object-center ${
                          isActive ? 'hero-ken-burns' : 'scale-105'
                        }`}
                      />
                    </div>
                    {isArtwork ? (
                      <button
                        type="button"
                        onClick={() => navigate(camp.ctaTarget, camp.ctaParam)}
                        className="absolute inset-0 w-full h-full cursor-pointer"
                        aria-label={camp.artworkAlt || camp.name}
                      >
                        <span className="sr-only">{camp.name}</span>
                      </button>
                    ) : (
                      <>
                        <div className={`absolute inset-0 bg-gradient-to-r ${scrim}`} />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#08152E]/70 via-transparent to-[#08152E]/25" />
                        <div className={`absolute inset-0 ${CONTAINER} flex flex-col justify-center pb-14 sm:pb-16`}>
                          <div
                            className={`max-w-2xl text-white transition-[transform,opacity] duration-500 ${
                              isActive ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                            }`}
                          >
                            {camp.badgeText && (
                              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 backdrop-blur-xs border border-white/20 text-[11px] sm:text-xs font-semibold tracking-wide text-[#FBBF24] mb-4">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#F58A27]" aria-hidden="true" />
                                <span>{camp.badgeText}</span>
                              </div>
                            )}
                            <h1
                              className="font-extrabold tracking-[-0.02em] leading-[1.04] mb-3.5 drop-shadow-xs"
                              style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.6rem)' }}
                            >
                              {camp.headline}
                            </h1>
                            <p className="text-sm sm:text-[17px] text-white/90 leading-relaxed mb-7 max-w-xl">
                              {camp.subtitle}
                            </p>
                            <div className="flex flex-wrap items-center gap-3">
                              <MagneticWrap>
                                <button
                                  type="button"
                                  onClick={() => navigate(camp.ctaTarget, camp.ctaParam)}
                                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold rounded-xl shadow-lg shadow-[#F58A27]/25 transition-[transform,background-color,box-shadow] duration-200 whitespace-nowrap cursor-pointer"
                                >
                                  {camp.ctaLabel}
                                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </MagneticWrap>
                              {camp.secondaryCtaLabel && (
                                <button
                                  type="button"
                                  onClick={() => navigate('customized')}
                                  className="inline-flex items-center gap-2 px-5 py-3 bg-white/12 hover:bg-white/22 text-white text-sm font-semibold border border-white/30 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  {camp.secondaryCtaLabel}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {/* Bottom Hero Controls */}
              {enabledCampaigns.length > 1 && (
                <div className={`absolute bottom-14 sm:bottom-16 left-0 right-0 z-20 ${CONTAINER} flex items-center justify-between gap-4`}>
                  <div className="flex items-center gap-4">
                    <span className="font-mono tabular-nums text-xs font-semibold text-white/90">
                      {String(activeIndex + 1).padStart(2, '0')} / {String(enabledCampaigns.length).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {enabledCampaigns.map((c, idx) => {
                        const active = idx === activeIndex;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setSlideIdx(idx)}
                            aria-label={`Show slide ${idx + 1}: ${c.name}`}
                            className={`relative h-1 rounded-full overflow-hidden transition-[width,background-color] duration-250 cursor-pointer ${
                              active ? 'w-12 bg-white/35' : 'w-4 bg-white/40 hover:bg-white/75'
                            }`}
                          >
                            {active && !paused && (
                              <span
                                key={`prog-${activeIndex}`}
                                style={{ animationDuration: '6500ms' }}
                                className="absolute inset-0 bg-[#F58A27] animate-hero-progress"
                              />
                            )}
                            {active && paused && <span className="absolute inset-0 bg-[#F58A27]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaused((p) => !p)}
                      className="w-9 h-9 rounded-lg bg-black/35 hover:bg-black/60 border border-white/20 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                      aria-label={paused ? 'Resume autoplay' : 'Pause autoplay'}
                    >
                      {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx((i) => (i - 1 + enabledCampaigns.length) % enabledCampaigns.length)
                      }
                      className="w-9 h-9 rounded-lg bg-black/35 hover:bg-black/60 border border-white/20 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                      aria-label="Previous campaign"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => (i + 1) % enabledCampaigns.length)}
                      className="w-9 h-9 rounded-lg bg-black/35 hover:bg-black/60 border border-white/20 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                      aria-label="Next campaign"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 2. TRAVEL SERVICE SHORTCUTS DOCK
         * ----------------------------------------------------------- */
        if (section.key === 'services') {
          const items = serviceShortcuts.slice(0, section.maxItems);
          if (items.length === 0) return null;

          return (
            <section key={section.id} aria-label="Travel service shortcuts" className={`${CONTAINER} -mt-9 sm:-mt-11 relative z-20`}>
              <div className="bg-white rounded-2xl shadow-lg ring-1 ring-[#CBD5E1]/80 overflow-hidden grid grid-cols-2 sm:grid-cols-4 lg:flex lg:divide-x divide-[#E2E8F0]">
                {items.map((s, idx) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => navigate(s.screen, s.param)}
                      className={`group flex-1 min-w-0 flex flex-col items-center justify-center text-center px-3 py-4 sm:py-5 hover:bg-[#F8FAFC] transition-colors cursor-pointer border-b sm:border-b lg:border-b-0 border-[#E2E8F0] ${
                        idx % 2 === 1 ? 'border-l sm:border-l-0 border-[#E2E8F0]' : ''
                      } ${idx % 4 !== 0 ? 'sm:border-l lg:border-l-0 sm:border-[#E2E8F0]' : ''}`}
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#EBF1FA] group-hover:bg-[#1A438B] text-[#1A438B] group-hover:text-white flex items-center justify-center mb-2 transition-colors">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-[13px] font-bold text-[#0E2247] group-hover:text-[#1A438B] whitespace-nowrap transition-colors">
                        {s.label}
                      </span>
                      <span className="text-[11px] text-[#64748B] mt-0.5 whitespace-nowrap">
                        {s.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Editorial Quick-Finder Bar */}
              {(() => {
                const q = quickQuery.trim().toLowerCase();
                const pkgMatches = q
                  ? publishedPackages
                      .filter(
                        (p) =>
                          p.title.toLowerCase().includes(q) ||
                          p.country.toLowerCase().includes(q) ||
                          p.destination.toLowerCase().includes(q) ||
                          p.region.toLowerCase().includes(q)
                      )
                      .slice(0, 4)
                  : [];
                const dstMatches = q
                  ? publishedDestinations
                      .filter(
                        (d) =>
                          d.name.toLowerCase().includes(q) ||
                          d.country.toLowerCase().includes(q) ||
                          d.region.toLowerCase().includes(q)
                      )
                      .slice(0, 3)
                  : [];
                const hasMatches = pkgMatches.length > 0 || dstMatches.length > 0;
                const moodChips: { label: string; screen: ScreenId; param?: string }[] = [
                  { label: 'Family', screen: 'packages', param: 'Family' },
                  { label: 'Honeymoon', screen: 'packages', param: 'Honeymoon' },
                  { label: 'Cruises', screen: 'packages', param: 'Cruises' },
                  { label: 'Europe', screen: 'packages', param: 'Europe' },
                ];

                return (
                  <div className="mt-4 bg-white/95 backdrop-blur-xs rounded-2xl shadow-sm ring-1 ring-[#CBD5E1]/70 px-4 py-3 flex flex-col md:flex-row md:items-center gap-3">
                    <div className="relative flex-1 min-w-0">
                      <Search
                        className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={quickQuery}
                        onFocus={() => setQuickFocused(true)}
                        onBlur={() => window.setTimeout(() => setQuickFocused(false), 160)}
                        onChange={(e) => setQuickQuery(e.target.value)}
                        placeholder="Search a destination, country, or holiday package..."
                        aria-label="Quick search destinations and packages"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8FAFC] hover:bg-[#F1F5F9] focus:bg-white border border-[#E2E8F0] focus:border-[#1A438B] rounded-xl text-[#0E2247] placeholder:text-[#64748B] transition-colors"
                      />
                      {quickFocused && q.length >= 2 && (
                        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 bg-white rounded-xl border border-[#CBD5E1] shadow-xl overflow-hidden divide-y divide-[#F1F5F9]">
                          {!hasMatches ? (
                            <div className="px-4 py-3 text-xs text-[#64748B] flex items-center justify-between gap-2">
                              <span>No direct matches for &ldquo;{quickQuery}&rdquo;.</span>
                              <button
                                type="button"
                                onMouseDown={() => navigate('customized')}
                                className="font-bold text-[#1A438B] hover:text-[#F58A27] cursor-pointer"
                              >
                                Request custom trip →
                              </button>
                            </div>
                          ) : (
                            <>
                              {dstMatches.map((d) => (
                                <button
                                  key={d.id}
                                  type="button"
                                  onMouseDown={() => navigate('destination', d.slug)}
                                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#F8FAFC] text-left cursor-pointer"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-[#0E2247] truncate">{d.name}</div>
                                    <div className="text-[11px] text-[#64748B] truncate">{d.country} · Destination Guide</div>
                                  </div>
                                  <ArrowRight className="w-3.5 h-3.5 text-[#F58A27] shrink-0" />
                                </button>
                              ))}
                              {pkgMatches.map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onMouseDown={() => navigate('package-detail', p.slug)}
                                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#F8FAFC] text-left cursor-pointer"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-[#0E2247] truncate">{p.title}</div>
                                    <div className="text-[11px] text-[#64748B] truncate">
                                      {p.country} · {p.nights}N/{p.days}D
                                    </div>
                                  </div>
                                  {p.showPrice && p.startingPriceSAR > 0 && (
                                    <span className="font-mono tabular-nums text-[11px] font-bold text-[#0E7490] shrink-0">
                                      SAR {p.startingPriceSAR.toLocaleString()}
                                    </span>
                                  )}
                                </button>
                              ))}
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                      {moodChips.map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => navigate(chip.screen, chip.param)}
                          className="px-3 py-1.5 rounded-full bg-[#EBF1FA] hover:bg-[#1A438B] text-[#1A438B] hover:text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 3. POPULAR HOLIDAY PACKAGES
         * ----------------------------------------------------------- */
        if (section.key === 'popular_packages') {
          const nonCruise = publishedPackages.filter((p) => !p.isCruise);
          const curated =
            section.featuredPackageIds && section.featuredPackageIds.length > 0
              ? section.featuredPackageIds
                  .map((id) => nonCruise.find((p) => p.id === id))
                  .filter((p): p is HolidayPackage => Boolean(p))
              : [];
          const items = (curated.length > 0 ? curated : nonCruise).slice(0, section.maxItems);
          if (items.length === 0) return null;

          return (
            <section key={section.id} id="chapter-popular_packages" className="pt-8 sm:pt-10 pb-14 sm:pb-16">
              <div className="mb-10 sm:mb-12">
                <DestinationMarquee
                  destinations={publishedDestinations}
                  onSelect={(slug) => navigate('destination', slug)}
                />
              </div>
              <div className={CONTAINER}>
                <CarouselSection
                  title={section.title}
                  subtitle={section.subtitle}
                  actionLabel={section.viewAllLabel || 'View all packages'}
                  onAction={() => navigate(section.viewAllScreen || 'packages', section.viewAllParam)}
                  ariaLabel="Popular holiday packages"
                >
                  {items.map((pkg) => renderPackageCard(pkg))}
                </CarouselSection>
              </div>
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 4. SPECIAL OFFERS & SEASONAL CAMPAIGNS (ADAPTIVE BENTO)
         * ----------------------------------------------------------- */
        if (section.key === 'special_offers' && publishedOffers.length > 0) {
          const offers = publishedOffers.slice(0, section.maxItems);

          return (
            <section key={section.id} id="chapter-special_offers" className="bg-white border-y border-[#E2E8F0] py-14 sm:py-18">
              <div className={CONTAINER}>
                <SectionHeader
                  title={section.title}
                  subtitle={section.subtitle}
                  actionLabel={section.viewAllLabel || 'Browse all offers'}
                  onAction={() => navigate(section.viewAllScreen || 'packages', section.viewAllParam)}
                />

                {offers.length === 1 && (
                  <button
                    type="button"
                    data-cursor="View Offer"
                    onClick={() => navigate(offers[0].targetScreen, offers[0].targetParam)}
                    className="relative w-full group bg-[#0E2247] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch text-left cursor-pointer shadow-lg hover:shadow-xl transition-shadow duration-300"
                  >
                    <div className="film-grain absolute inset-0 pointer-events-none" aria-hidden="true" />
                    <TravelBannerWatermark className="hidden lg:block absolute inset-0 w-full h-full opacity-65" />
                    <div data-gsap="clip-reveal" className="relative z-10 lg:col-span-7 min-h-[280px] sm:min-h-[360px] overflow-hidden">
                      <SmartImage
                        src={offers[0].image}
                        alt={offers[0].title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    </div>
                    <div className="relative z-10 lg:col-span-5 p-7 sm:p-10 text-white flex flex-col justify-center">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#FBBF24] mb-2">
                        {offers[0].badge && <span>{offers[0].badge}</span>}
                        {offers[0].badge && <span aria-hidden="true">·</span>}
                        <span className="font-mono tabular-nums">{offers[0].priceHint}</span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold leading-tight mb-3">{offers[0].title}</h3>
                      <p className="text-sm text-white/80 leading-relaxed mb-6">{offers[0].subtitle}</p>
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-[#F58A27] group-hover:text-white transition-colors">
                        Explore Campaign <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                )}

                {offers.length === 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {offers.map((o) => renderOfferOverlayCard(o, true))}
                  </div>
                )}

                {offers.length === 3 && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    <div className="lg:col-span-7 flex">{renderOfferOverlayCard(offers[0], true)}</div>
                    <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
                      {offers.slice(1).map((o) => renderOfferOverlayCard(o, false))}
                    </div>
                  </div>
                )}

                {offers.length >= 4 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {offers.map((o, idx) => renderOfferOverlayCard(o, idx < 2))}
                  </div>
                )}
              </div>
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 5. EXPLORE DESTINATIONS (GEOGRAPHICAL DISCOVERY)
         * ----------------------------------------------------------- */
        if (section.key === 'destinations') {
          const regionTabs: ('All' | 'Europe' | 'Middle East' | 'Asia' | 'Caucasus')[] = [
            'All',
            'Europe',
            'Middle East',
            'Asia',
            'Caucasus',
          ];
          const filtered =
            destRegion === 'All'
              ? publishedDestinations
              : publishedDestinations.filter((d) => d.region === destRegion);
          const displayed = filtered.slice(0, section.maxItems);

          const scrollDest = (dir: -1 | 1) => {
            const el = destRailRef.current;
            if (!el) return;
            el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.78, 300), behavior: 'smooth' });
          };

          return (
            <section key={section.id} id="chapter-destinations" className={`${CONTAINER} py-14 sm:py-18`}>
              <SectionHeader
                title={section.title}
                subtitle={section.subtitle}
                actionLabel={section.viewAllLabel || 'View all destinations'}
                onAction={() => navigate(section.viewAllScreen || 'destinations', section.viewAllParam)}
              />

              <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
                <div className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/75 rounded-lg overflow-x-auto max-w-full">
                  {regionTabs.map((tab) => {
                    const active = destRegion === tab;
                    const count =
                      tab === 'All'
                        ? publishedDestinations.length
                        : publishedDestinations.filter((d) => d.region === tab).length;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setDestRegion(tab)}
                        className={`px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap rounded-md transition-[background-color,color,box-shadow] duration-200 cursor-pointer ${
                          active
                            ? 'bg-white text-[#0E2247] shadow-xs'
                            : 'text-[#475569] hover:text-[#0E2247]'
                        }`}
                      >
                        {tab === 'All' ? 'All Regions' : tab}{' '}
                        <span className="font-mono tabular-nums text-[11px] opacity-65">({count})</span>
                      </button>
                    );
                  })}
                </div>

                {displayed.length > 4 && (
                  <div className="hidden sm:flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => scrollDest(-1)}
                      aria-label="Scroll destinations previous"
                      className="w-9 h-9 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#1A438B] text-[#0E2247] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollDest(1)}
                      aria-label="Scroll destinations next"
                      className="w-9 h-9 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#1A438B] text-[#0E2247] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {displayed.length === 0 ? (
                <div className="bg-white rounded-2xl ring-1 ring-[#E2E8F0] p-10 text-center space-y-2.5 text-sm text-[#64748B]">
                  <EmptyTravelIllustration className="w-28 h-22 mx-auto" />
                  <p>
                    No published destination guides in {destRegion} yet.{' '}
                    <button
                      type="button"
                      onClick={() => navigate('packages', destRegion)}
                      className="font-semibold text-[#1A438B] hover:underline cursor-pointer"
                    >
                      Browse {destRegion} holiday packages instead
                    </button>
                  </p>
                </div>
              ) : displayed.length === 1 ? (
                /* Spotlight card avoids a lone orphan tile on single-destination regions */
                (() => {
                  const d = displayed[0];
                  const pkgCount = countPackagesForDestination(d.name, d.country);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => navigate('destination', d.slug)}
                      className="card-lift w-full group bg-white rounded-2xl overflow-hidden ring-1 ring-[#E2E8F0] hover:ring-[#1A438B]/40 shadow-xs hover:shadow-lg grid grid-cols-1 lg:grid-cols-12 text-left cursor-pointer"
                    >
                      <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[300px] overflow-hidden bg-[#E2E8F0]">
                        <SmartImage
                          src={d.heroImage}
                          alt={d.name}
                          className="media-zoom w-full h-full object-cover"
                        />
                      </div>
                      <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-center">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#0E7490] mb-2">
                          <span>{d.region}</span>
                          <span aria-hidden="true">·</span>
                          <span>{d.country}</span>
                          {pkgCount > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {pkgCount} {pkgCount === 1 ? 'package' : 'packages'}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-bold text-[#0E2247] mb-2">{d.name}</h3>
                        <p className="text-sm text-[#475569] leading-relaxed mb-5 line-clamp-3">
                          {d.overview || d.tagline}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#334155] pb-5 mb-5 border-b border-[#E2E8F0]">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#F58A27]" />
                            Best: {d.bestMonths}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-[#1A438B]" />
                            {d.flightDuration}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1A438B] group-hover:text-[#F58A27] transition-colors">
                          Explore {d.name} <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </button>
                  );
                })()
              ) : displayed.length > 4 ? (
                /* Balanced horizontal discovery rail for 5+ destinations (eliminates orphan wrapping) */
                <div
                  ref={destRailRef}
                  className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2 animate-fade-in"
                >
                  {displayed.map((d) => {
                    const pkgCount = countPackagesForDestination(d.name, d.country);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => navigate('destination', d.slug)}
                        className="w-[260px] sm:w-[290px] shrink-0 snap-start group text-left cursor-pointer"
                      >
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#E2E8F0] mb-3">
                          <SmartImage
                            src={d.heroImage}
                            alt={d.name}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-1">
                          <span className="font-semibold text-[#0E7490]">{d.region}</span>
                          <span className="font-mono tabular-nums">{d.flightDuration}</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#0E2247] group-hover:text-[#1A438B] transition-colors leading-snug">
                          {d.name}
                        </h3>
                        <p className="text-xs text-[#475569] mt-0.5 flex items-center justify-between gap-2">
                          <span>{d.country}</span>
                          {pkgCount > 0 && (
                            <span className="font-medium text-[#1A438B]">
                              {pkgCount} {pkgCount === 1 ? 'package' : 'packages'}
                            </span>
                          )}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div
                  className={`grid gap-5 animate-fade-in ${
                    displayed.length === 2
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : displayed.length === 3
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : 'grid-cols-2 lg:grid-cols-4'
                  }`}
                >
                  {displayed.map((d) => {
                    const pkgCount = countPackagesForDestination(d.name, d.country);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => navigate('destination', d.slug)}
                        className="group text-left cursor-pointer"
                      >
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#E2E8F0] mb-3">
                          <SmartImage
                            src={d.heroImage}
                            alt={d.name}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-1">
                          <span className="font-semibold text-[#0E7490]">{d.region}</span>
                          <span className="font-mono tabular-nums">{d.flightDuration}</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#0E2247] group-hover:text-[#1A438B] transition-colors leading-snug">
                          {d.name}
                        </h3>
                        <p className="text-xs text-[#475569] mt-0.5 flex items-center justify-between gap-2">
                          <span>{d.country}</span>
                          {pkgCount > 0 && (
                            <span className="font-medium text-[#1A438B]">
                              {pkgCount} {pkgCount === 1 ? 'package' : 'packages'}
                            </span>
                          )}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 6. TOP 10 CITIES — INTERACTIVE FEATURED SHOWCASE
         * ----------------------------------------------------------- */
        if (section.key === 'top_cities' && topCities.length > 0 && activeCity) {
          const orderedCities = topCities.slice(0, section.maxItems);
          const matchingCityPkgs = countPackagesForDestination(activeCity.name, activeCity.country);

          return (
            <section key={section.id} id="chapter-top_cities" className="bg-white border-y border-[#E2E8F0] py-14 sm:py-18">
              <div className={CONTAINER}>
                <SectionHeader
                  title={section.title}
                  subtitle={section.subtitle}
                  actionLabel={section.viewAllLabel || 'Explore Top 10 Cities'}
                  onAction={() => navigate('destinations')}
                />

                {/* Mobile/Tablet Ordered Strip */}
                <div className="lg:hidden flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-3">
                  {orderedCities.map((city, idx) => {
                    const active = idx === safeCityIdx;
                    return (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => setSelectedCityIdx(idx)}
                        className={`shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0E2247] text-white shadow-xs'
                            : 'bg-[#F4F6FA] text-[#334155] border border-[#E2E8F0]'
                        }`}
                      >
                        <span className={`font-mono tabular-nums ${active ? 'text-[#F58A27]' : 'text-[#64748B]'}`}>
                          {String(city.topCityOrder || idx + 1).padStart(2, '0')}
                        </span>
                        <span>{city.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Desktop Master-Detail Featured City Experience */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                  {/* Left: Featured City Stage */}
                  <div
                    key={activeCity.id}
                    className="stage-crossfade group/stage lg:col-span-7 xl:col-span-8 relative min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] rounded-2xl overflow-hidden bg-[#0E2247] shadow-xl ring-1 ring-[#0E2247]/15"
                  >
                    <div data-gsap="parallax-media" className="absolute inset-0 will-change-transform">
                      <SmartImage
                        src={activeCity.heroImage}
                        alt={activeCity.name}
                        className="media-zoom w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08152E]/95 via-[#0E2247]/40 to-[#0E2247]/20" />

                    {/* Top rank indicator */}
                    <div className="absolute top-5 left-6 right-6 flex items-center justify-between text-white">
                      <div className="flex items-center gap-2.5 text-xs font-semibold">
                        <span className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-[#F58A27] leading-none">
                          {String(activeCity.topCityOrder || safeCityIdx + 1).padStart(2, '0')}
                        </span>
                        <span className="h-5 w-px bg-white/30" aria-hidden="true" />
                        <span className="text-white/90">{activeCity.region}</span>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-white/80">
                        {safeCityIdx + 1} / {orderedCities.length}
                      </span>
                    </div>

                    {/* Bottom Featured City Narrative & Actions */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 lg:p-9 text-white">
                      <div className="text-xs sm:text-sm font-semibold text-[#FBBF24] mb-1.5">
                        {activeCity.country}
                      </div>
                      <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-2">
                        {activeCity.name}
                      </h3>
                      <p className="text-sm sm:text-[15px] text-white/88 leading-relaxed max-w-2xl mb-5">
                        {activeCity.tagline}
                      </p>

                      {/* Key Travel Facts */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-white/15 mb-5 text-xs">
                        <div>
                          <div className="text-white/60 mb-0.5">Flight time</div>
                          <div className="font-mono tabular-nums font-semibold text-white">
                            {activeCity.flightDuration}
                          </div>
                        </div>
                        <div>
                          <div className="text-white/60 mb-0.5">Best months</div>
                          <div className="font-semibold text-white truncate">{activeCity.bestMonths}</div>
                        </div>
                        <div>
                          <div className="text-white/60 mb-0.5">Currency</div>
                          <div className="font-semibold text-white truncate">{activeCity.currency}</div>
                        </div>
                        <div>
                          <div className="text-white/60 mb-0.5">Visa overview</div>
                          <div className="font-semibold text-white truncate">{activeCity.visaSummary}</div>
                        </div>
                      </div>

                      {/* Concise Travel Highlights */}
                      {activeCity.attractions && activeCity.attractions.length > 0 && (
                        <div className="hidden sm:flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/80 mb-6">
                          <span className="font-semibold text-white/95">Highlights:</span>
                          {activeCity.attractions.slice(0, 3).map((attr, idx) => (
                            <React.Fragment key={attr.name}>
                              {idx > 0 && <span aria-hidden="true" className="text-white/40">·</span>}
                              <span>{attr.name}</span>
                            </React.Fragment>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => navigate('destination', activeCity.slug)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>Explore {activeCity.name}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                        {matchingCityPkgs > 0 && (
                          <button
                            type="button"
                            onClick={() => navigate('packages', activeCity.region)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/12 hover:bg-white/22 text-white text-xs sm:text-sm font-semibold border border-white/25 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            View {matchingCityPkgs} {matchingCityPkgs === 1 ? 'Package' : 'Packages'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Ordered City Selection Rail (Desktop) */}
                  <div className="hidden lg:flex lg:col-span-5 xl:col-span-4 flex-col bg-[#F8FAFC] rounded-2xl ring-1 ring-[#E2E8F0] overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E2E8F0] bg-white flex items-center justify-between text-xs font-bold text-[#0E2247]">
                      <span>Select a featured city</span>
                      <span className="font-mono tabular-nums text-[#64748B]">
                        01–{String(orderedCities.length).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0] max-h-[492px]">
                      {orderedCities.map((city, idx) => {
                        const active = idx === safeCityIdx;
                        return (
                          <button
                            key={city.id}
                            type="button"
                            onClick={() => setSelectedCityIdx(idx)}
                            className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0E2247] text-white'
                                : 'hover:bg-[#EBF1FA]/70 text-[#0F172A]'
                            }`}
                          >
                            <span
                              className={`w-6 text-center font-mono tabular-nums text-xs font-bold shrink-0 ${
                                active ? 'text-[#F58A27]' : 'text-[#64748B]'
                              }`}
                            >
                              {String(city.topCityOrder || idx + 1).padStart(2, '0')}
                            </span>
                            <SmartImage
                              src={city.heroImage}
                              alt={city.name}
                              className="w-12 h-9 rounded-md object-cover shrink-0 bg-[#E2E8F0]"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-bold leading-tight truncate">{city.name}</div>
                              <div
                                className={`text-[11px] truncate ${
                                  active ? 'text-white/75' : 'text-[#64748B]'
                                }`}
                              >
                                {city.country}
                              </div>
                            </div>
                            <span
                              className={`font-mono tabular-nums text-[11px] shrink-0 ${
                                active ? 'text-[#FBBF24]' : 'text-[#64748B]'
                              }`}
                            >
                              {city.flightDuration}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 7. HOLIDAYS FOR EVERY TRAVELLER (CMS-DERIVED)
         * ----------------------------------------------------------- */
        if (section.key === 'traveler_styles' && travelerStyles.length > 0) {
          const displayedStyles = travelerStyles.slice(0, section.maxItems);
          const colClass =
            displayedStyles.length <= 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : displayedStyles.length === 4
              ? 'grid-cols-2 lg:grid-cols-4'
              : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5';

          return (
            <section key={section.id} id="chapter-traveler_styles" className={`${CONTAINER} py-14 sm:py-18`}>
              <SectionHeader
                title={section.title}
                subtitle={section.subtitle}
                actionLabel={section.viewAllLabel || 'View all packages'}
                onAction={() => navigate(section.viewAllScreen || 'packages', section.viewAllParam)}
              />

              <div className={`grid gap-4 ${colClass}`}>
                {displayedStyles.map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={st.onClick}
                    className="group relative aspect-[4/5] sm:aspect-[5/6] rounded-xl overflow-hidden text-left cursor-pointer"
                  >
                    <SmartImage
                      src={st.img}
                      alt={st.label}
                      className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B3A]/92 via-[#0B1B3A]/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-white">
                      <div className="text-[11px] font-mono tabular-nums text-[#FBBF24] mb-1">
                        {st.count} {st.count === 1 ? 'package' : 'packages'}
                      </div>
                      <div className="text-base sm:text-lg font-bold leading-snug">{st.label}</div>
                      <div className="text-xs text-white/80 mt-1 line-clamp-2">{st.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 8. CUSTOMIZED HOLIDAYS (CORE OFFERING — BEFORE CRUISES)
         * ----------------------------------------------------------- */
        if (section.key === 'customized_banner') {
          return (
            <section key={section.id} id="chapter-customized_banner" className={`${CONTAINER} pb-14 sm:pb-18`}>
              <div className="relative bg-[#0E2247] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-lg">
                <div className="film-grain absolute inset-0 pointer-events-none" aria-hidden="true" />
                <TravelBannerWatermark className="hidden lg:block absolute inset-0 w-full h-full opacity-75" />
                <div className="relative z-10 lg:col-span-7 p-7 sm:p-10 lg:p-12 text-white flex flex-col justify-center">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#FBBF24] mb-3">
                    <span className="w-6 h-px bg-[#F58A27]" aria-hidden="true" />
                    <span>Tailor-Made Travel Desk</span>
                  </div>
                  <h2 className="text-2xl sm:text-[34px] font-bold tracking-tight leading-[1.15] mb-3">
                    {section.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-white/82 leading-relaxed max-w-xl mb-7">
                    {section.subtitle}. Go beyond set packages — our {publicState.settings.officeCities} desk builds multi-country routes, family villas, rail passes, and private transfers around your dates.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-5 border-y border-white/15 mb-7 text-xs">
                    <div>
                      <div className="font-mono text-[#F58A27] font-bold mb-1">01</div>
                      <div className="font-semibold text-white">Share dates &amp; travel style</div>
                      <div className="text-white/65 mt-0.5">Destination ideas, cabin class &amp; pace</div>
                    </div>
                    <div>
                      <div className="font-mono text-[#F58A27] font-bold mb-1">02</div>
                      <div className="font-semibold text-white">Review tailored proposal</div>
                      <div className="text-white/65 mt-0.5">Hotels, routing &amp; clear SAR quote</div>
                    </div>
                    <div>
                      <div className="font-mono text-[#F58A27] font-bold mb-1">03</div>
                      <div className="font-semibold text-white">Travel with desk support</div>
                      <div className="text-white/65 mt-0.5">Direct advisor access throughout</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('customized')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Build a Custom Trip</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openContact('Custom Trip Desk')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/25 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <WhatsAppIcon className="w-4 h-4 text-[#4ADE80]" />
                      Speak to an Advisor
                    </button>
                  </div>
                </div>
                <div data-gsap="clip-reveal" className="lg:col-span-5 min-h-[260px] lg:min-h-[400px] overflow-hidden relative">
                  <div data-gsap="parallax-media" className="w-full h-full will-change-transform">
                    <SmartImage
                      src={IMG.customPlanning}
                      alt="Custom travel planning"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 9. CRUISE HOLIDAYS (SEASONAL OCEAN BAND)
         * ----------------------------------------------------------- */
        if (section.key === 'cruises') {
          const cruises = publishedPackages.filter((p) => p.isCruise).slice(0, section.maxItems);
          if (cruises.length === 0) return null;

          return (
            <section
              key={section.id}
              id="chapter-cruises"
              className="relative overflow-hidden bg-gradient-to-br from-[#0B1B3A] via-[#0E2247] to-[#0C4A6E] py-16 sm:py-20 text-white"
            >
              <div className="film-grain absolute inset-0 pointer-events-none" aria-hidden="true" />
              <TravelBannerWatermark className="absolute inset-0 w-full h-full opacity-55" />
              <div className={`${CONTAINER} relative z-10`}>
                <SectionHeader
                  title={section.title}
                  subtitle={section.subtitle}
                  actionLabel={section.viewAllLabel || 'Browse all cruises'}
                  onAction={() => navigate(section.viewAllScreen || 'packages', section.viewAllParam || 'Cruises')}
                  tone="dark"
                />

                <div
                  className={`grid gap-6 items-stretch ${
                    cruises.length === 1 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
                  }`}
                >
                  {cruises.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      data-gsap="card"
                      data-cursor="View Trip"
                      onClick={() => navigate('package-detail', c.slug)}
                      className="card-lift group bg-white text-[#0F172A] rounded-2xl overflow-hidden text-left grid grid-cols-1 sm:grid-cols-12 items-stretch shadow-lg hover:shadow-2xl cursor-pointer"
                    >
                      <div
                        className={`${
                          cruises.length === 1 ? 'sm:col-span-6 lg:col-span-7 min-h-[260px]' : 'sm:col-span-5 aspect-[16/10] sm:aspect-auto'
                        } bg-[#E2E8F0] overflow-hidden`}
                      >
                        <SmartImage
                          src={c.coverImage}
                          alt={c.title}
                          className="media-zoom w-full h-full object-cover"
                        />
                      </div>
                      <div
                        className={`${
                          cruises.length === 1 ? 'sm:col-span-6 lg:col-span-5 p-7 sm:p-9' : 'sm:col-span-7 p-5 sm:p-6'
                        } flex flex-col justify-between gap-4`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0E7490] mb-1.5">
                            <Ship className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{c.embarkationPort || c.departureCity}</span>
                            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                            <span className="font-mono tabular-nums">
                              {c.nights}N/{c.days}D
                            </span>
                          </div>
                          <h3
                            className={`${
                              cruises.length === 1 ? 'text-2xl' : 'text-lg'
                            } font-bold text-[#0E2247] group-hover:text-[#1A438B] transition-colors leading-snug`}
                          >
                            {c.title}
                          </h3>
                          <p className="text-sm text-[#475569] mt-2 line-clamp-2 leading-relaxed">{c.summary}</p>
                        </div>
                        <div className="flex items-end justify-between pt-3.5 border-t border-[#E2E8F0]">
                          {c.showPrice === false ? (
                            <div>
                              <div className="text-[11px] text-[#64748B]">Seasonal fare</div>
                              <span className="text-sm font-bold text-[#0E7490]">Request a Quote</span>
                            </div>
                          ) : (
                            <div>
                              <div className="text-[11px] text-[#64748B]">Starting from</div>
                              <span className="text-lg font-bold font-mono tabular-nums text-[#0E2247]">
                                SAR {c.startingPriceSAR.toLocaleString()}
                              </span>
                            </div>
                          )}
                          <span className="text-xs font-semibold text-[#F58A27] inline-flex items-center gap-1 pb-0.5">
                            View Voyage{' '}
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 10. TRAVEL GUIDES & USEFUL INFORMATION
         * ----------------------------------------------------------- */
        if (section.key === 'travel_guides' && publishedGuides.length > 0) {
          const guides = publishedGuides.slice(0, section.maxItems);
          return (
            <section key={section.id} id="chapter-travel_guides" className="bg-white border-b border-[#E2E8F0] py-14 sm:py-18">
              <div className={CONTAINER}>
                <SectionHeader
                  title={section.title}
                  subtitle={section.subtitle}
                  actionLabel={section.viewAllLabel || 'Explore destination guides'}
                  onAction={() => navigate('destinations')}
                />

                <div
                  className={`grid gap-6 sm:gap-7 ${
                    guides.length === 1
                      ? 'grid-cols-1 max-w-2xl'
                      : guides.length === 2
                      ? 'grid-cols-1 md:grid-cols-2'
                      : 'grid-cols-1 md:grid-cols-3'
                  }`}
                >
                  {guides.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      data-gsap="card"
                      data-cursor="Read Guide"
                      onClick={() => setActiveGuide(g)}
                      className="card-lift group text-left flex flex-col cursor-pointer rounded-2xl"
                    >
                      <div className="aspect-[16/10] rounded-2xl bg-[#E2E8F0] overflow-hidden mb-4 shadow-xs ring-1 ring-[#E2E8F0] group-hover:shadow-lg transition-shadow duration-250">
                        <SmartImage
                          src={g.image}
                          alt={g.title}
                          className="media-zoom w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#64748B] mb-2">
                        <span className="font-semibold text-[#0E7490]">{g.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{g.readTime}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0E2247] group-hover:text-[#1A438B] transition-colors mb-2 leading-snug">
                        {g.title}
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed line-clamp-2 flex-1">{g.summary}</p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A438B] group-hover:text-[#F58A27] mt-3 transition-colors">
                        Read guide <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 11. ABOUT AZMEEL (CREDIBLE & GROUNDED)
         * ----------------------------------------------------------- */
        if (section.key === 'about') {
          const pillars = [
            {
              icon: Award,
              title: 'Eastern Province Travel Desk',
              desc: `Direct in-person and remote support from our offices in ${publicState.settings.officeCities}.`,
            },
            {
              icon: ShieldCheck,
              title: 'Curated Properties & Partners',
              desc: 'Family-friendly rooms, vetted transfers, and clear itinerary details before you commit.',
            },
            {
              icon: FileCheck2,
              title: 'Visa & Documentation Guidance',
              desc: 'Structured checklists and appointment preparation for Schengen, UK, and international travel.',
            },
            {
              icon: Headphones,
              title: 'Dedicated Human Assistance',
              desc: 'Direct phone, email, and WhatsApp access to real advisors—no account required.',
            },
          ];

          return (
            <section key={section.id} id="chapter-about" className={`${CONTAINER} py-14 sm:py-18`}>
              <div className="max-w-2xl mb-10">
                <h2 className="text-2xl sm:text-[32px] font-bold text-[#0E2247] tracking-tight leading-tight">
                  {section.title}
                </h2>
                <p className="text-sm sm:text-[15px] text-[#475569] mt-2 leading-relaxed">{section.subtitle}.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-8 border-t border-[#CBD5E1]">
                {pillars.map((p) => {
                  const Icon = p.icon;
                  return (
                    <div key={p.title}>
                      <Icon className="w-6 h-6 text-[#1A438B] mb-3.5" strokeWidth={1.75} />
                      <h3 className="text-base font-bold text-[#0E2247] mb-1.5">{p.title}</h3>
                      <p className="text-sm text-[#475569] leading-relaxed">{p.desc}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        }

        /* -----------------------------------------------------------
         * 12. DIRECT CUSTOMER ASSISTANCE (SEAMLESS FOOTER TRANSITION)
         * ----------------------------------------------------------- */
        if (section.key === 'assistance') {
          return (
            <section key={section.id} className="bg-[#EBF1FA] border-t border-[#CBD5E1] py-10 sm:py-12">
              <div className={`${CONTAINER} flex flex-col lg:flex-row lg:items-center justify-between gap-6`}>
                <div className="max-w-xl">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0E2247] tracking-tight">
                    {section.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#334155] mt-1.5 leading-relaxed">
                    {section.subtitle}. Open {publicState.settings.hours}.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => openContact('WhatsApp Travel Desk')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    Chat on WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => openContact('Call Travel Desk')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-[#F8FAFC] text-[#0E2247] ring-1 ring-[#CBD5E1] text-sm font-bold font-mono tabular-nums transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Phone className="w-4 h-4 text-[#1A438B]" aria-hidden="true" />
                    {publicState.settings.phone}
                  </button>
                  <button
                    type="button"
                    onClick={() => openContact('Email Inquiry')}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white hover:bg-[#F8FAFC] text-[#0E2247] ring-1 ring-[#CBD5E1] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Mail className="w-4 h-4 text-[#1A438B]" aria-hidden="true" />
                    Email Desk
                  </button>
                </div>
              </div>
            </section>
          );
        }

        return null;
      })}

      {/* Act 5: Monumental Editorial Closing Band */}
      <section className="relative overflow-hidden bg-[#08152E] text-white py-20 sm:py-28 border-t border-white/10">
        <div className="film-grain absolute inset-0 pointer-events-none" aria-hidden="true" />
        <TravelBannerWatermark className="absolute inset-0 w-full h-full opacity-55" />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full bg-[#1A438B]/30 blur-3xl pointer-events-none"
        />
        <div className={`${CONTAINER} relative z-10 text-center flex flex-col items-center`}>
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#F58A27] mb-5">
            {publicState.settings.officeCities}
          </p>
          <div className="overflow-hidden max-w-4xl">
            <h2
              data-gsap="mask-line"
              className="font-extrabold tracking-[-0.025em] leading-[1.02]"
              style={{ fontSize: 'clamp(2.4rem, 6.2vw, 5.25rem)' }}
            >
              Where will we take you{' '}
              <span className="font-serif-editorial italic font-semibold text-[#FBBF24]">
                next?
              </span>
            </h2>
          </div>
          <p className="mt-5 text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
            Handcrafted multi-city itineraries, private transfers, visas, and family escapes curated by our licensed Saudi advisors.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <MagneticWrap>
              <button
                type="button"
                onClick={() => navigate('customized')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold shadow-xl shadow-[#F58A27]/25 transition-[transform,background-color,box-shadow] duration-200 cursor-pointer"
              >
                <span>Start a Custom Journey</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </MagneticWrap>
            <MagneticWrap strength={0.16}>
              <button
                type="button"
                onClick={() => openContact('Closing CTA — WhatsApp')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white text-sm font-semibold backdrop-blur-xs transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#4ADE80]" />
                <span>Chat on WhatsApp</span>
              </button>
            </MagneticWrap>
          </div>
        </div>
      </section>

      <GuideReaderModal guide={activeGuide} onClose={() => setActiveGuide(null)} />
    </div>
  );
}
