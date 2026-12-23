import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Search,
  Plane,
  ArrowRight,
  Phone,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from '../../components/SmartImage';
import { EmptyTravelIllustration, TravelBannerWatermark, WhatsAppIcon } from '../../components/TravelSvgArt';
import { IMG } from '../../data/seed';

export function DestinationDiscoveryScreen() {
  const { publicState, navigate, openContact } = useStore();
  const [region, setRegion] = useState<'All' | 'Europe' | 'Middle East' | 'Asia' | 'Caucasus'>('All');
  const [query, setQuery] = useState('');

  const regions: ('All' | 'Europe' | 'Middle East' | 'Asia' | 'Caucasus')[] = [
    'All',
    'Europe',
    'Middle East',
    'Asia',
    'Caucasus',
  ];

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

  const filteredDirectory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedDestinations.filter((d) => {
      const matchReg = region === 'All' || d.region === region;
      const matchQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q);
      return matchReg && matchQ;
    });
  }, [publishedDestinations, region, query]);

  return (
    <div>
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-[#64748B]">
          <button onClick={() => navigate('home')} className="hover:text-[#1A438B] cursor-pointer">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#0E2247]">Destinations & Top 10 Cities</span>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative h-[320px] sm:h-[380px] overflow-hidden bg-[#0E2247]">
        <SmartImage src={IMG.paris} alt="Explore worldwide destinations" className="w-full h-full object-cover" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2247]/95 via-[#0E2247]/68 to-[#0E2247]/15" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-center text-white">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2.5">
            Destination Discovery · {publishedDestinations.length} Published Guides
          </p>
          <h1
            className="font-extrabold tracking-tight leading-[1.08] max-w-2xl mb-3"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.25rem)' }}
          >
            Explore Destinations & Top 10 Cities
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
            Compare direct flight times, best travel seasons, visa guidance, and curated family neighbourhoods before planning your next escape.
          </p>
        </div>
      </section>

      {/* Band 1: Ordered Top 10 Cities Spotlight (White) */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-1.5">Most Requested</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E2247] tracking-tight">
                Top 10 Cities to Explore
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                Ranked favourite city breaks for families, shoppers, and couples departing from Saudi Arabia.
              </p>
            </div>
            <button
              onClick={() => navigate('packages')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1A438B] hover:text-[#F58A27] cursor-pointer"
            >
              Browse Holiday Packages <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {topCities.map((city, idx) => (
              <button
                key={city.id}
                onClick={() => navigate('destination', city.slug)}
                className="group relative aspect-[3/4] rounded-2xl overflow-hidden text-left cursor-pointer shadow-xs hover:shadow-xl transition-all duration-300"
              >
                <SmartImage
                  src={city.heroImage}
                  alt={city.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/95 via-[#0E2247]/25 to-transparent" />
                <span className="absolute top-3 left-3.5 font-mono tabular-nums text-3xl font-extrabold text-white/45 leading-none select-none">
                  {String(city.topCityOrder || idx + 1).padStart(2, '0')}
                </span>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <div className="text-lg font-extrabold leading-tight group-hover:text-[#F58A27] transition-colors">
                    {city.name}
                  </div>
                  <div className="text-xs text-white/80 mt-0.5">{city.country}</div>
                  <div className="text-[11px] text-white/75 flex items-center gap-1.5 mt-2 pt-2 border-t border-white/15">
                    <Plane className="w-3 h-3 text-[#F58A27] shrink-0" />
                    <span className="truncate">{city.flightDuration}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Band 2: Searchable Directory by Region (#F4F6FA) */}
      <section className="bg-[#F4F6FA] border-y border-[#E2E8F0] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E2247] tracking-tight">
                All Countries & Cities
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                Filter destination guides by region or search by city and country.
              </p>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or country..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white ring-1 ring-[#E2E8F0] rounded-lg focus:outline-none focus:ring-[#1A438B]"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 overflow-x-auto pb-0 mb-8 border-b border-[#CBD5E1]/70">
            {regions.map((r) => {
              const active = region === r;
              const count =
                r === 'All'
                  ? publishedDestinations.length
                  : publishedDestinations.filter((d) => d.region === r).length;
              return (
                <button
                  key={r}
                  onClick={() => setRegion(r)}
                  className={`py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 -mb-[1px] transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0E2247] border-[#F58A27]'
                      : 'text-[#64748B] border-transparent hover:text-[#0E2247]'
                  }`}
                >
                  {r === 'All' ? 'All Regions' : r}{' '}
                  <span className="font-mono tabular-nums text-[11px] opacity-70">({count})</span>
                </button>
              );
            })}
          </div>

          {filteredDirectory.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] p-12 text-center space-y-3">
              <EmptyTravelIllustration className="w-32 h-24 mx-auto" />
              <p className="text-sm font-semibold text-[#0E2247]">
                No destination guides match “{query || region}”.
              </p>
              <button
                onClick={() => {
                  setQuery('');
                  setRegion('All');
                }}
                className="px-4 py-2 text-xs font-bold text-[#0E2247] bg-[#EBF1FA] hover:bg-[#DCE7F7] rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDirectory.map((d) => (
                <button
                  key={d.id}
                  onClick={() => navigate('destination', d.slug)}
                  className="group bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] hover:shadow-lg overflow-hidden text-left flex flex-col transition-all duration-300 cursor-pointer"
                >
                  <div className="relative aspect-[16/10] bg-[#E2E8F0] overflow-hidden">
                    <SmartImage
                      src={d.heroImage}
                      alt={d.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-[11px] font-semibold text-[#64748B] mb-1.5">
                      <span className="text-[#0E7490] uppercase tracking-wider">{d.region}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{d.country}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{d.bestMonths}</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0E2247] group-hover:text-[#1A438B] mb-1">{d.name}</h3>
                    <p className="text-xs text-[#64748B] mb-2">{d.visaSummary}</p>
                    <p className="text-xs text-[#475569] line-clamp-2 flex-1 leading-relaxed">{d.tagline}</p>
                    <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-bold text-[#0E2247]">
                      <span>Open Destination Guide</span>
                      <ArrowRight className="w-4 h-4 text-[#F58A27] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Band 3: Full-Bleed Multi-City Promo */}
      <section className="relative overflow-hidden bg-[#0E2247] text-white">
        <TravelBannerWatermark className="absolute inset-0 w-full h-full opacity-80" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2">
              Multi-City Combinations
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Combine Two or More Cities in One Trip
            </h2>
            <p className="text-sm text-white/80 mt-2 leading-relaxed">
              Pair London + Paris by Eurostar, Switzerland + Italy, or Tokyo + Kyoto—built around your exact dates.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => navigate('customized')}
              className="px-6 py-3 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold cursor-pointer transition-colors"
            >
              Build Custom Itinerary
            </button>
            <button
              onClick={() => openContact('Multi-City Destination Help')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/12 hover:bg-white/22 text-white text-sm font-semibold border border-white/20 cursor-pointer transition-colors"
            >
              <Phone className="w-4 h-4" />
              Speak to Advisor
            </button>
          </div>
        </div>
      </section>

      {/* Band 4: Full-Bleed Direct Assistance */}
      <section className="bg-white border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0E2247]">Not sure which destination suits your family?</h2>
            <p className="text-sm text-[#475569] mt-0.5">
              Message our {publicState.settings.officeCities} travel desk for weather, visa, and hotel recommendations.
            </p>
          </div>
          <button
            onClick={() => openContact('Destination Recommendation')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold whitespace-nowrap cursor-pointer transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4" />
            WhatsApp Travel Desk
          </button>
        </div>
      </section>
    </div>
  );
}
