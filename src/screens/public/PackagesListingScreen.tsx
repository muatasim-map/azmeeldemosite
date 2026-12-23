import { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Search,
  SlidersHorizontal,
  ArrowRight,
  Phone,
  RotateCcw,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from '../../components/SmartImage';
import { EmptyTravelIllustration, TravelBannerWatermark, WhatsAppIcon } from '../../components/TravelSvgArt';
import { IMG } from '../../data/seed';

const KNOWN_COLLECTIONS = ['Family', 'Honeymoon', 'Adventure', 'City Break', 'Luxury', 'Winter'];

export function PackagesListingScreen({ initialRegion }: { initialRegion?: string }) {
  const { publicState, navigate, openContact } = useStore();
  const isInitialCollection = Boolean(initialRegion && KNOWN_COLLECTIONS.includes(initialRegion));
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>(
    initialRegion && !isInitialCollection ? initialRegion : 'All'
  );
  const [selectedDuration, setSelectedDuration] = useState<string>('All');
  const [selectedCollection, setSelectedCollection] = useState<string>(
    isInitialCollection && initialRegion ? initialRegion : 'All'
  );
  const [maxPrice, setMaxPrice] = useState<number>(12000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'duration'>('featured');
  const [visibleCount, setVisibleCount] = useState<number>(6);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    if (initialRegion && KNOWN_COLLECTIONS.includes(initialRegion)) {
      setSelectedCollection(initialRegion);
      setSelectedRegion('All');
    } else {
      setSelectedRegion(initialRegion || 'All');
      setSelectedCollection('All');
    }
    setVisibleCount(6);
  }, [initialRegion]);

  const regions = ['All', 'Europe', 'Middle East', 'Asia', 'Caucasus', 'Cruises'];
  const collections = ['All', ...KNOWN_COLLECTIONS];
  const durations = [
    { label: 'All Durations', value: 'All' },
    { label: 'Short (3–4 Nights)', value: 'short' },
    { label: 'Classic (5–6 Nights)', value: 'classic' },
    { label: 'Extended (7+ Nights)', value: 'long' },
  ];

  const publishedPackages = useMemo(
    () => publicState.packages.filter((p) => p.status === 'Published'),
    [publicState.packages]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedPackages
      .filter((p) => {
        const matchQ =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.country.toLowerCase().includes(q) ||
          p.destination.toLowerCase().includes(q);
        const matchRegion = selectedRegion === 'All' || p.region === selectedRegion;
        const matchCol = selectedCollection === 'All' || p.collection === selectedCollection;
        const matchPrice = p.showPrice === false || p.startingPriceSAR <= maxPrice;
        const matchDur =
          selectedDuration === 'All' ||
          (selectedDuration === 'short' && p.nights <= 4) ||
          (selectedDuration === 'classic' && p.nights >= 5 && p.nights <= 6) ||
          (selectedDuration === 'long' && p.nights >= 7);
        return matchQ && matchRegion && matchCol && matchPrice && matchDur;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.startingPriceSAR - b.startingPriceSAR;
        if (sortBy === 'price-desc') return b.startingPriceSAR - a.startingPriceSAR;
        if (sortBy === 'duration') return b.nights - a.nights;
        return Number(b.featured) - Number(a.featured);
      });
  }, [publishedPackages, search, selectedRegion, selectedCollection, maxPrice, selectedDuration, sortBy]);

  const activeFilters = [
    search.trim() ? { label: `Search: ${search.trim()}`, clear: () => setSearch('') } : null,
    selectedRegion !== 'All' ? { label: `Region: ${selectedRegion}`, clear: () => setSelectedRegion('All') } : null,
    selectedCollection !== 'All' ? { label: `Style: ${selectedCollection}`, clear: () => setSelectedCollection('All') } : null,
    selectedDuration !== 'All'
      ? { label: durations.find((d) => d.value === selectedDuration)?.label || selectedDuration, clear: () => setSelectedDuration('All') }
      : null,
    maxPrice < 12000 ? { label: `Up to SAR ${maxPrice.toLocaleString()}`, clear: () => setMaxPrice(12000) } : null,
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const resetFilters = () => {
    setSearch('');
    setSelectedRegion('All');
    setSelectedDuration('All');
    setSelectedCollection('All');
    setMaxPrice(12000);
    setSortBy('featured');
    setVisibleCount(6);
  };

  const displayed = filtered.slice(0, visibleCount);
  const remaining = filtered.length - displayed.length;

  const FilterControls = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
        <h2 className="text-sm font-bold text-[#0E2247] flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#1A438B]" />
          Refine Results
        </h2>
        <button
          onClick={resetFilters}
          className="text-xs font-semibold text-[#1A438B] hover:text-[#F58A27] inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">Search</label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Country or city..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
          />
        </div>
      </div>

      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2">Region</div>
        <div className="space-y-0.5">
          {regions.map((reg) => {
            const count =
              reg === 'All'
                ? publishedPackages.length
                : publishedPackages.filter((p) => p.region === reg).length;
            return (
              <button
                key={reg}
                onClick={() => {
                  setSelectedRegion(reg);
                  setVisibleCount(6);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedRegion === reg
                    ? 'bg-[#EBF1FA] text-[#0E2247]'
                    : 'text-[#334155] hover:bg-[#F4F6FA]'
                }`}
              >
                <span>{reg}</span>
                <span className="font-mono tabular-nums text-[11px] text-[#64748B]">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0]">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">Duration</label>
        <select
          value={selectedDuration}
          onChange={(e) => setSelectedDuration(e.target.value)}
          className="w-full px-3 py-2 text-xs font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
        >
          {durations.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-[#E2E8F0]">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Max Budget</span>
          <span className="font-mono tabular-nums font-bold text-[#0E2247]">
            SAR {maxPrice.toLocaleString()}
          </span>
        </div>
        <input
          type="range"
          min={2000}
          max={12000}
          step={250}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#1A438B] cursor-pointer"
          aria-label="Maximum package budget in SAR"
        />
        <div className="flex justify-between text-[10px] font-mono text-[#64748B] mt-1">
          <span>2,000</span>
          <span>12,000+</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F4F6FA]">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-[#64748B]">
          <button onClick={() => navigate('home')} className="hover:text-[#1A438B] cursor-pointer">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#0E2247]">Holiday Packages</span>
        </div>
      </div>

      {/* Cinematic Promotional Banner */}
      <section className="relative h-[280px] sm:h-[340px] overflow-hidden bg-[#0E2247]">
        <SmartImage src={IMG.alpineHero} alt="Scenic alpine lake and mountain holiday destination" className="w-full h-full object-cover" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2247]/95 via-[#0E2247]/70 to-[#0E2247]/15" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-center text-white">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2.5">
            Departures from {publicState.settings.officeCities}
          </p>
          <h1
            className="font-extrabold tracking-tight leading-[1.08] mb-3 max-w-2xl"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Holiday Packages Worldwide
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
            Compare {publishedPackages.length} curated itineraries and cruises across Europe, Middle East, Asia, and the Caucasus—with visa support and flexible hotel upgrades.
          </p>
        </div>
      </section>

      {/* Collection Tabs Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-6 overflow-x-auto no-scrollbar">
          {collections.map((col) => {
            const active = selectedCollection === col;
            return (
              <button
                key={col}
                onClick={() => {
                  setSelectedCollection(col);
                  setVisibleCount(6);
                }}
                className={`py-4 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                  active
                    ? 'text-[#0E2247] border-[#F58A27]'
                    : 'text-[#64748B] border-transparent hover:text-[#0E2247]'
                }`}
              >
                {col === 'All' ? 'All Collections' : `${col} Holidays`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Catalogue */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] p-6 sticky top-[120px]">
          {FilterControls}
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex animate-fade-in">
            <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFilterOpen(false)} />
            <div className="relative w-[300px] max-w-[88vw] h-full bg-white p-5 overflow-y-auto shadow-2xl z-10 animate-drawer-in">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E2E8F0]">
                <span className="text-sm font-bold text-[#0E2247]">Filters</span>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#EEF2F7] cursor-pointer"
                  aria-label="Close filters"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {FilterControls}
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full mt-6 py-2.5 bg-[#0E2247] text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                Show {filtered.length} Packages
              </button>
            </div>
          </div>
        )}

        {/* Right Grid */}
        <div className="lg:col-span-9 space-y-6">
          {/* Toolbar & Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0E2247] bg-white ring-1 ring-[#E2E8F0] rounded-lg cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters {activeFilters.length > 0 ? `(${activeFilters.length})` : ''}
              </button>
              <p className="text-xs sm:text-sm text-[#475569]">
                Showing <strong className="text-[#0E2247] font-mono tabular-nums">{displayed.length}</strong> of{' '}
                <strong className="text-[#0E2247] font-mono tabular-nums">{filtered.length}</strong> packages
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="pkg-sort" className="text-xs font-semibold text-[#64748B]">
                Sort by
              </label>
              <select
                id="pkg-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-1.5 text-xs font-semibold bg-white ring-1 ring-[#E2E8F0] rounded-lg cursor-pointer text-[#0E2247] focus:outline-none"
              >
                <option value="featured">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="duration">Longest Duration</option>
              </select>
            </div>
          </div>

          {/* Active Removable Filter Chips */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeFilters.map((f) => (
                <button
                  key={f.label}
                  onClick={f.clear}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white ring-1 ring-[#CBD5E1] hover:ring-[#1A438B] text-[#0E2247] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>{f.label}</span>
                  <X className="w-3 h-3 text-[#64748B]" />
                </button>
              ))}
              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-[#64748B] hover:text-[#0E2247] underline ml-1 cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] p-12 text-center space-y-3">
              <EmptyTravelIllustration className="w-32 h-24 mx-auto" />
              <h3 className="text-lg font-bold text-[#0E2247]">No holiday packages match your filters</h3>
              <p className="text-sm text-[#64748B] max-w-md mx-auto">
                Try increasing your budget slider, switching regions, or request a tailor-made itinerary for your exact dates.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 text-xs font-bold text-[#0E2247] bg-[#EBF1FA] hover:bg-[#DCE7F7] rounded-lg cursor-pointer"
                >
                  Reset Filters
                </button>
                <button
                  onClick={() => navigate('customized')}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] rounded-lg cursor-pointer"
                >
                  Request Custom Package
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {displayed.map((pkg) => (
                  <button
                    key={pkg.id}
                    onClick={() => navigate('package-detail', pkg.slug)}
                    className="group bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] overflow-hidden text-left hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer"
                  >
                    <div className="relative aspect-[16/10] bg-[#E2E8F0] overflow-hidden">
                      <SmartImage
                        src={pkg.coverImage}
                        alt={pkg.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-[11px] font-semibold text-[#64748B] mb-2">
                        <span className="text-[#0E7490] uppercase tracking-wider">
                          {pkg.isCruise ? 'Cruise' : pkg.collection}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{pkg.country}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{pkg.nights}N/{pkg.days}D</span>
                      </div>
                      <h3 className="text-base font-bold text-[#0E2247] group-hover:text-[#1A438B] transition-colors mb-1.5 leading-snug">
                        {pkg.title}
                      </h3>
                      <p className="text-xs text-[#475569] line-clamp-2 flex-1 mb-5 leading-relaxed">{pkg.summary}</p>
                      <div className="pt-3.5 border-t border-[#E2E8F0] flex items-end justify-between gap-2">
                        {pkg.showPrice === false ? (
                          <div>
                            <div className="text-[11px] text-[#64748B]">Flexible pricing</div>
                            <div className="text-sm font-bold text-[#0E7490]">Request a Quote</div>
                          </div>
                        ) : (
                          <div>
                            <div className="text-[11px] text-[#64748B]">Starting from</div>
                            <div className="text-base font-extrabold font-mono tabular-nums text-[#0E2247]">
                              SAR {pkg.startingPriceSAR.toLocaleString()}
                            </div>
                          </div>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F58A27]">
                          View <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {remaining > 0 && (
                <div className="text-center pt-4">
                  <button
                    onClick={() => setVisibleCount((c) => c + 3)}
                    className="px-6 py-2.5 rounded-lg bg-white hover:bg-[#0E2247] hover:text-white ring-1 ring-[#CBD5E1] text-sm font-bold text-[#0E2247] transition-colors cursor-pointer"
                  >
                    Load More Packages ({remaining} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Full-Bleed Custom Package Promo Band */}
      <section className="relative overflow-hidden bg-[#0E2247] text-white">
        <TravelBannerWatermark className="absolute inset-0 w-full h-full opacity-80" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2">Tailor-Made Travel</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Didn&apos;t Find Your Exact Dates or Route?
            </h2>
            <p className="text-sm text-white/80 mt-2 leading-relaxed">
              Tell us your destinations, hotel tier, and travellers—we&apos;ll tailor a fresh proposal within one business day.
            </p>
          </div>
          <button
            onClick={() => navigate('customized')}
            className="px-6 py-3 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold whitespace-nowrap cursor-pointer shrink-0 transition-colors"
          >
            Build Custom Trip
          </button>
        </div>
      </section>

      {/* Full-Bleed Direct Assistance Band */}
      <section className="bg-white border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0E2247]">Need Help Planning Your Next Trip?</h2>
            <p className="text-sm text-[#475569] mt-0.5">
              Speak with our {publicState.settings.officeCities} desk for flight bundles and family room upgrades.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => openContact('Package Consultation (WhatsApp)')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" /> WhatsApp Support
            </button>
            <button
              onClick={() => openContact('Package Consultation (Phone)')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg ring-1 ring-[#CBD5E1] hover:bg-[#F4F6FA] text-[#0E2247] text-sm font-bold font-mono tabular-nums transition-colors cursor-pointer"
            >
              <Phone className="w-4 h-4 text-[#1A438B]" /> {publicState.settings.phone}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
