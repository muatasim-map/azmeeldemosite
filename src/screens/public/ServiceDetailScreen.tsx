import { useEffect, useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Plane,
  Globe,
  Briefcase,
  Users,
  Building2,
  ShieldCheck,
  FileCheck2,
  Ship,
  CarFront,
  Compass,
  CheckCircle2,
  Info,
  Phone,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from '../../components/SmartImage';
import { RouteStepConnector, TravelBannerWatermark, WhatsAppIcon } from '../../components/TravelSvgArt';

const iconMap = {
  plane: Plane,
  globe: Globe,
  briefcase: Briefcase,
  users: Users,
  building: Building2,
  shield: ShieldCheck,
  file: FileCheck2,
  ship: Ship,
  car: CarFront,
  compass: Compass,
};

export function ServiceDetailScreen({ slug }: { slug?: string }) {
  const { publicState, navigate, openContact } = useStore();
  const service = publicState.services.find((s) => s.slug === slug || s.id === slug);

  const [openFaq, setOpenFaq] = useState<string | null>(null);

  useEffect(() => {
    setOpenFaq(service?.faqs[0]?.id || null);
  }, [slug, service?.id]);

  if (!service || service.status === 'Draft' || service.status === 'Archived') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#EBF1FA] text-[#1A438B] flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0E2247]">Travel Service Not Found</h1>
        <p className="text-sm text-[#475569] max-w-md mx-auto">
          This travel service page is unavailable or could not be located.
        </p>
        <button
          onClick={() => navigate('home')}
          className="px-5 py-2.5 rounded-lg bg-[#0E2247] hover:bg-[#1A438B] text-white text-sm font-bold cursor-pointer"
        >
          Back to Home
        </button>
      </div>
    );
  }

  if (!service.pageActive) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#FFF4EB] text-[#B45309] flex items-center justify-center mx-auto">
          <Info className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0E2247]">{service.name} Is Temporarily Paused</h1>
        <p className="text-sm text-[#475569] max-w-md mx-auto">
          This dedicated service page is currently switched off for the season. Our travel advisors can still assist you directly upon request.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={() => openContact(`${service.name} Inquiry`)}
            className="px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold cursor-pointer"
          >
            Speak With Travel Desk
          </button>
          <button
            onClick={() => navigate('packages')}
            className="px-5 py-2.5 rounded-lg bg-white ring-1 ring-[#CBD5E1] text-[#0E2247] text-sm font-semibold cursor-pointer"
          >
            Browse Holiday Packages
          </button>
        </div>
      </div>
    );
  }

  const relatedServices = publicState.services
    .filter((s) => s.id !== service.id && s.pageActive && s.status === 'Published')
    .slice(0, 4);
  const seasonalPromos = publicState.offers.filter((o) => o.status === 'Published').slice(0, 3);

  return (
    <div>
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-[#64748B]">
          <button onClick={() => navigate('home')} className="hover:text-[#1A438B] cursor-pointer">Home</button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Travel Services</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#0E2247]">{service.name}</span>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative h-[320px] sm:h-[380px] overflow-hidden bg-[#0E2247]">
        <SmartImage src={service.heroImage} alt={service.heroHeadline} className="w-full h-full object-cover" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2247]/95 via-[#0E2247]/72 to-[#0E2247]/15" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-center text-white">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2.5">{service.shortTitle}</p>
          <h1
            className="font-extrabold tracking-tight leading-[1.08] max-w-2xl mb-3"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.25rem)' }}
          >
            {service.heroHeadline}
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed mb-7">
            {service.heroSubtitle}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => openContact(`${service.name} Desk`)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Speak with {service.name} Desk
            </button>
            <button
              onClick={() => navigate('packages')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/12 hover:bg-white/22 text-white text-sm font-semibold border border-white/25 transition-colors cursor-pointer"
            >
              Browse Holiday Packages
            </button>
          </div>
        </div>
      </section>

      {/* Band 1: Introduction (White) */}
      <section className="bg-white py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E2247] tracking-tight">
              {service.introHeading}
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">{service.introBody}</p>
            {service.editorialNotice && (
              <div className="pl-4 border-l-2 border-[#F58A27] py-1 mt-5">
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{service.editorialNotice}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Band 2: Service Categories (#F4F6FA) */}
      <section className="bg-[#F4F6FA] border-y border-[#E2E8F0] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-6">
            {service.name} Services We Arrange
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {service.categories.map((cat) => {
              const Icon = iconMap[cat.icon] || Globe;
              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-[#EBF1FA] text-[#1A438B] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#0E2247] mb-1.5">{cat.title}</h3>
                    <p className="text-xs text-[#475569] leading-relaxed">{cat.description}</p>
                  </div>
                  <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
                    {cat.highlights.map((h) => (
                      <div key={h} className="flex items-center gap-2 text-xs font-medium text-[#334155]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3: Offerings / Routes (White) */}
      {service.offerings.length > 0 && (
        <section className="bg-white py-12 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-6">
              {service.offeringsHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {service.offerings.map((o) => (
                <div key={o.id} className="bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] overflow-hidden flex flex-col">
                  <div className="aspect-[16/10] bg-[#E2E8F0]">
                    <SmartImage src={o.image} alt={o.title} />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E7490] mb-1.5">{o.meta}</div>
                    <h3 className="text-sm font-bold text-[#0E2247] mb-1.5">{o.title}</h3>
                    <p className="text-xs text-[#475569] leading-relaxed mb-4 flex-1">{o.detail}</p>
                    <div className="pt-3 border-t border-[#E2E8F0] text-xs font-extrabold text-[#0E2247]">
                      {o.priceHint}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Band 4: Checklist (#F4F6FA) */}
      <section className="bg-[#F4F6FA] border-y border-[#E2E8F0] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-6">
            <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight">{service.checklistHeading}</h2>
            <p className="text-sm text-[#475569] mt-1.5">{service.checklistDescription}</p>
          </div>
          <div className="divide-y divide-[#CBD5E1]/70 border-y border-[#CBD5E1]/70">
            {service.checklistItems.map((item) => (
              <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 mt-1 ${item.required ? 'text-[#1A438B]' : 'text-[#64748B]'}`} />
                  <div>
                    <div className="text-sm font-bold text-[#0E2247]">{item.title}</div>
                    <div className="text-xs text-[#475569] mt-0.5 leading-relaxed">{item.note}</div>
                  </div>
                </div>
                <div className="text-xs text-[#64748B] whitespace-nowrap pl-7 sm:pl-0">
                  <span>{item.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className={item.required ? 'font-bold text-[#0E2247]' : 'font-medium text-[#64748B]'}>
                    {item.required ? 'Required' : 'If applicable'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 5: 3-Step Process (White) */}
      <section className="bg-white py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-8">
            How {service.name} Works With Azmeel
          </h2>
          <div className="relative">
            <RouteStepConnector className="hidden md:block absolute -top-5 left-0 right-0 w-full h-11 opacity-75" />
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:divide-x divide-[#E2E8F0]">
            {service.processSteps.map((st, idx) => (
              <div key={st.step} className={idx > 0 ? 'md:pl-8' : ''}>
                <div className="font-mono tabular-nums text-3xl font-extrabold text-[#F58A27]/90 leading-none mb-3">
                  {String(st.step).padStart(2, '0')}
                </div>
                <h3 className="text-base font-bold text-[#0E2247] mb-1.5">{st.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{st.description}</p>
              </div>
            ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: Seasonal Promotions (#F4F6FA) */}
      {seasonalPromos.length > 0 && (
        <section className="bg-[#F4F6FA] border-y border-[#E2E8F0] py-12 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight">Pair With Seasonal Holiday Offers</h2>
              <button onClick={() => navigate('packages')} className="text-xs font-bold text-[#1A438B] hover:text-[#F58A27] cursor-pointer">
                View all packages →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {seasonalPromos.map((o) => (
                <button
                  key={o.id}
                  onClick={() => navigate(o.targetScreen, o.targetParam)}
                  className="group relative h-56 rounded-2xl overflow-hidden text-left cursor-pointer shadow-xs hover:shadow-lg transition-shadow"
                >
                  <SmartImage src={o.image} alt={o.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/92 via-[#0E2247]/35 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <div className="text-xs font-mono font-bold text-[#F58A27] mb-1">{o.priceHint}</div>
                    <div className="text-lg font-bold leading-snug">{o.title}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Band 7: FAQs & Related Services (White) */}
      <section className="bg-white py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {service.faqs.length > 0 && (
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-5">Frequently Asked Questions</h2>
              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {service.faqs.map((faq) => {
                  const open = openFaq === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        onClick={() => setOpenFaq(open ? null : faq.id)}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:text-[#1A438B]"
                        aria-expanded={open}
                      >
                        <span className="text-sm font-bold text-[#0E2247]">{faq.question}</span>
                        <ChevronDown className={`w-4 h-4 text-[#475569] shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                      </button>
                      <div className="accordion-panel" data-open={open}>
                        <div>
                          <div className="pb-4 text-sm text-[#475569] leading-relaxed">
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className={service.faqs.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'}>
            <h2 className="text-2xl font-extrabold text-[#0E2247] tracking-tight mb-5">Related Travel Services</h2>
            <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {relatedServices.map((rs) => (
                <button
                  key={rs.id}
                  onClick={() => navigate('service', rs.slug)}
                  className="group w-full py-4 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#F8FAFC] px-2 -mx-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0E2247] group-hover:text-[#1A438B] truncate">{rs.name}</div>
                    <div className="text-xs text-[#64748B] truncate mt-0.5">{rs.shortTitle}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#F58A27] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 8: Full-Bleed Direct Assistance */}
      <section className="relative overflow-hidden bg-[#0E2247] text-white">
        <TravelBannerWatermark className="absolute inset-0 w-full h-full opacity-75" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Ready to arrange your {service.name.toLowerCase()}?
            </h2>
            <p className="text-sm text-white/80 mt-1.5">
              Reach our travel advisors across {publicState.settings.officeCities}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => openContact(`${service.name} — WhatsApp`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-sm font-bold transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" /> WhatsApp Support
            </button>
            <button
              onClick={() => openContact(`${service.name} — Phone`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/12 hover:bg-white/22 text-sm font-semibold font-mono tabular-nums transition-colors cursor-pointer"
            >
              <Phone className="w-4 h-4" /> {publicState.settings.phone}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
