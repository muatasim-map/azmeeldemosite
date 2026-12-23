import {
  ChevronRight,
  Plane,
  Banknote,
  Languages,
  Calendar,
  ShieldCheck,
  Clock,
  ArrowRight,
  Sun,
  AlertCircle,
  Phone,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from '../../components/SmartImage';
import { WhatsAppIcon } from '../../components/TravelSvgArt';

export function DestinationDetailScreen({ slug }: { slug?: string }) {
  const { publicState, navigate, openContact } = useStore();
  const dst = publicState.destinations.find(
    (d) => (d.slug === slug || d.id === slug) && d.status === 'Published'
  );

  if (!dst) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#EBF1FA] text-[#1A438B] flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0E2247]">Destination Guide Not Found</h1>
        <p className="text-sm text-[#475569] max-w-md mx-auto">
          We couldn&apos;t find a published destination guide for that link. Explore all available destinations and our Top 10 Cities below.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={() => navigate('destinations')}
            className="px-5 py-2.5 rounded-lg bg-[#0E2247] hover:bg-[#1A438B] text-white text-sm font-bold cursor-pointer"
          >
            Explore All Destinations
          </button>
          <button
            onClick={() => navigate('home')}
            className="px-5 py-2.5 rounded-lg bg-white ring-1 ring-[#CBD5E1] text-[#0E2247] text-sm font-semibold cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const publishedPackages = publicState.packages.filter((p) => p.status === 'Published');
  const matchingPackages = publishedPackages.filter(
    (p) =>
      p.country.toLowerCase().includes(dst.country.toLowerCase()) ||
      p.destination.toLowerCase().includes(dst.name.toLowerCase())
  );
  const displayPackages = matchingPackages.length > 0 ? matchingPackages : publishedPackages.filter((p) => !p.isCruise).slice(0, 3);
  const relatedDestinations = publicState.destinations
    .filter((d) => d.slug !== dst.slug && d.status === 'Published')
    .sort((a, b) => {
      const aRel = dst.relatedSlugs.includes(a.slug) ? 1 : 0;
      const bRel = dst.relatedSlugs.includes(b.slug) ? 1 : 0;
      return bRel - aRel;
    })
    .slice(0, 3);

  return (
    <div>
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-[#64748B]">
          <button onClick={() => navigate('home')} className="hover:text-[#1A438B] cursor-pointer">Home</button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button onClick={() => navigate('destinations')} className="hover:text-[#1A438B] cursor-pointer">Destinations</button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#0E2247]">{dst.name}</span>
        </div>
      </div>

      {/* Panoramic Destination Hero */}
      <section className="relative h-[380px] sm:h-[460px] overflow-hidden bg-[#0E2247]">
        <SmartImage src={dst.heroImage} alt={dst.name} className="w-full h-full object-cover" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/95 via-[#0E2247]/42 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 pb-10 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2">
            {dst.country} · {dst.region}
            {dst.isTopCity && dst.topCityOrder ? ` · Top 10 City #${dst.topCityOrder}` : ''}
          </p>
          <h1
            className="font-extrabold tracking-tight leading-[1.05] mb-2.5"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
          >
            {dst.name}
          </h1>
          <p className="text-sm sm:text-base text-white/90 max-w-2xl leading-relaxed">{dst.tagline}</p>
        </div>
      </section>

      {/* Quick Destination Information Strip */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-xs">
          <div className="flex items-start gap-2.5">
            <Plane className="w-4 h-4 text-[#1A438B] shrink-0 mt-0.5" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#64748B]">Flight Time</div>
              <div className="font-bold text-[#0E2247] mt-0.5">{dst.flightDuration}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-[#0E7490] shrink-0 mt-0.5" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#64748B]">Best Months</div>
              <div className="font-bold text-[#0E2247] mt-0.5">{dst.bestMonths}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#64748B]">Visa Entry</div>
              <div className="font-bold text-[#0E2247] mt-0.5">{dst.visaSummary}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Banknote className="w-4 h-4 text-[#F58A27] shrink-0 mt-0.5" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#64748B]">Currency</div>
              <div className="font-bold text-[#0E2247] mt-0.5">{dst.currency}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Languages className="w-4 h-4 text-[#1A438B] shrink-0 mt-0.5" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#64748B]">Language</div>
              <div className="font-bold text-[#0E2247] mt-0.5">{dst.language}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Band 1: Overview & Why Visit (White) */}
      <section className="bg-white py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E2247] tracking-tight">Why Visit {dst.name}</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">{dst.overview}</p>
          </div>
          {dst.whyVisit.length > 0 && (
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6 lg:border-l border-[#E2E8F0] lg:pl-10">
              {dst.whyVisit.map((w, idx) => (
                <div key={w.title}>
                  <div className="font-mono tabular-nums text-xs font-extrabold text-[#F58A27] mb-2">
                    0{idx + 1}
                  </div>
                  <h3 className="text-sm font-bold text-[#0E2247] mb-1.5">{w.title}</h3>
                  <p className="text-xs text-[#475569] leading-relaxed">{w.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Band 2: Popular Neighbourhoods (#F4F6FA) */}
      {dst.neighborhoods.length > 0 && (
        <section className="bg-[#F4F6FA] border-y border-[#E2E8F0] py-12 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-6">Popular Neighbourhoods to Stay</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {dst.neighborhoods.map((n) => (
                <div key={n.name} className="bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] overflow-hidden">
                  <div className="aspect-[16/10] bg-[#E2E8F0]">
                    <SmartImage src={n.image} alt={n.name} />
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-bold text-[#0E2247]">{n.name}</h3>
                    <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">{n.vibe}</p>
                    <p className="text-xs font-semibold text-[#0E7490] mt-3 pt-3 border-t border-[#E2E8F0]">
                      Best for · {n.bestFor}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Band 3: Top Attractions (White) */}
      {dst.attractions.length > 0 && (
        <section className="bg-white py-12 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-6">Top Attractions & Places to Visit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {dst.attractions.map((a) => (
                <div key={a.name} className="flex flex-col">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#E2E8F0] mb-3.5">
                    <SmartImage src={a.image} alt={a.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5 mb-1">
                    <span className="text-[#0E7490]">{a.district}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="w-3 h-3" /> {a.duration}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0E2247] mb-1">{a.name}</h3>
                  <p className="text-xs text-[#475569] leading-relaxed">{a.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Band 4: Experiences & Best Time to Visit (#F4F6FA) */}
      {(dst.experiences.length > 0 || dst.seasons.length > 0) && (
        <section className="bg-[#F4F6FA] border-y border-[#E2E8F0] py-12 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {dst.experiences.length > 0 && (
              <div className="lg:col-span-6">
                <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-5">Popular Experiences</h2>
                <div className="divide-y divide-[#CBD5E1]/70 border-y border-[#CBD5E1]/70">
                  {dst.experiences.map((ex) => (
                    <div key={ex.title} className="py-4 flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-[#0E2247]">{ex.title}</h3>
                        <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{ex.summary}</p>
                      </div>
                      <span className="text-[11px] font-bold text-[#0E7490] whitespace-nowrap shrink-0">
                        {ex.season}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {dst.seasons.length > 0 && (
              <div className="lg:col-span-6">
                <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-5">Best Time to Visit</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {dst.seasons.map((s) => (
                    <div key={s.season} className="pt-4 border-t border-[#CBD5E1]/70">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-[#0E2247] flex items-center gap-1.5">
                          <Sun className="w-4 h-4 text-[#F58A27]" />
                          {s.season}
                        </span>
                        <span className="text-xs font-mono tabular-nums text-[#64748B]">{s.months}</span>
                      </div>
                      <div className="text-xs font-mono tabular-nums font-bold text-[#1A438B] mb-1">{s.weather}</div>
                      <p className="text-xs text-[#475569] leading-relaxed">{s.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Band 5: Available Holiday Packages (White) */}
      <section className="bg-white py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight">Holiday Packages Featuring {dst.name}</h2>
            <button onClick={() => navigate('packages')} className="text-xs font-bold text-[#1A438B] hover:text-[#F58A27] cursor-pointer">
              View all packages →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayPackages.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => navigate('package-detail', pkg.slug)}
                className="group bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] overflow-hidden text-left hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#E2E8F0]">
                  <SmartImage src={pkg.coverImage} alt={pkg.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-[11px] font-semibold text-[#64748B] mb-1.5">
                    <span className="text-[#0E7490] uppercase tracking-wider">{pkg.collection}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{pkg.nights}N/{pkg.days}D</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{pkg.country}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0E2247] group-hover:text-[#1A438B] mb-3">{pkg.title}</h3>
                  <div className="mt-auto pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                    {pkg.showPrice === false ? (
                      <span className="text-sm font-bold text-[#0E7490]">Request a Quote</span>
                    ) : (
                      <span className="text-base font-extrabold font-mono tabular-nums text-[#0E2247]">
                        SAR {pkg.startingPriceSAR.toLocaleString()}
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4 text-[#F58A27]" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Band 6: Practical Info & Related Destinations (#F4F6FA) */}
      <section className="bg-[#F4F6FA] border-y border-[#E2E8F0] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="text-xl font-extrabold text-[#0E2247] tracking-tight mb-4">Practical Travel Information</h2>
            <dl className="divide-y divide-[#CBD5E1]/70 border-y border-[#CBD5E1]/70 text-xs">
              {dst.practicalInfo.map((info) => (
                <div key={info.label} className="py-3.5 flex flex-col gap-1">
                  <dt className="font-bold text-[#0E2247]">{info.label}</dt>
                  <dd className="text-[#475569] leading-relaxed">{info.value}</dd>
                </div>
              ))}
              <div className="py-3.5 flex flex-col gap-1">
                <dt className="font-bold text-[#0E2247]">Time Zone</dt>
                <dd className="text-[#475569] font-mono tabular-nums">{dst.timeZone}</dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#0E2247] tracking-tight">Related Destinations</h2>
              <button
                onClick={() => navigate('destinations')}
                className="text-xs font-bold text-[#1A438B] hover:text-[#F58A27] cursor-pointer"
              >
                All destinations →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedDestinations.map((rd) => (
                <button
                  key={rd.id}
                  onClick={() => navigate('destination', rd.slug)}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden text-left cursor-pointer shadow-xs hover:shadow-lg transition-shadow"
                >
                  <SmartImage src={rd.heroImage} alt={rd.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/92 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <div className="text-base font-bold">{rd.name}</div>
                    <div className="text-xs text-white/80">{rd.country}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 7: Full-Bleed Customized Promo */}
      <section className="bg-[#0E2247] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2">
              Tailor-Made {dst.name} Trips
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Build a Custom {dst.name} Itinerary</h2>
            <p className="text-sm text-white/80 mt-1.5">
              Combine {dst.name} with nearby cities, private chauffeurs, or connecting family suites.
            </p>
          </div>
          <button
            onClick={() => navigate('customized')}
            className="px-6 py-3 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold whitespace-nowrap cursor-pointer shrink-0 transition-colors"
          >
            Start Custom Request
          </button>
        </div>
      </section>

      {/* Band 8: Full-Bleed Direct Assistance */}
      <section className="bg-white border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0E2247]">Need help planning {dst.name}?</h2>
            <p className="text-sm text-[#475569] mt-0.5">
              Our {publicState.settings.officeCities} desks assist with hotels, visas, and family flights.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => openContact(`${dst.name} Travel Guide — WhatsApp`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold cursor-pointer transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" /> WhatsApp Support
            </button>
            <button
              onClick={() => openContact(`${dst.name} Travel Guide — Phone`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg ring-1 ring-[#CBD5E1] hover:bg-[#F4F6FA] text-[#0E2247] text-sm font-bold font-mono tabular-nums cursor-pointer transition-colors"
            >
              <Phone className="w-4 h-4 text-[#1A438B]" /> {publicState.settings.phone}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
