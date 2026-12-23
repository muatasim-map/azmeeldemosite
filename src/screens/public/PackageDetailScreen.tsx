import { useEffect, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  MapPin,
  Clock,
  Calendar,
  Building2,
  TrainFront,
  CheckCircle2,
  XCircle,
  Phone,
  Plane,
  ShieldCheck,
  ArrowRight,
  Send,
  X,
  Maximize2,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from '../../components/SmartImage';
import { WhatsAppIcon } from '../../components/TravelSvgArt';

export function PackageDetailScreen({ slug }: { slug?: string }) {
  const { publicState, navigate, addInquiry, notify, openContact } = useStore();
  const pkg = publicState.packages.find(
    (p) => (p.slug === slug || p.id === slug) && p.status === 'Published'
  );

  const [expandedDays, setExpandedDays] = useState<number[]>([1, 2]);
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Sticky inquiry form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [travelDate, setTravelDate] = useState('2026-07-15');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelectedImage(0);
    setExpandedDays([1, 2]);
    setLightboxOpen(false);
    setSubmitted(false);
  }, [slug]);

  const gallery = pkg ? (pkg.gallery.length > 0 ? pkg.gallery : [pkg.coverImage]) : [];

  useEffect(() => {
    if (!lightboxOpen || gallery.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setSelectedImage((i) => (i + 1) % gallery.length);
      if (e.key === 'ArrowLeft') setSelectedImage((i) => (i - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, gallery.length]);

  if (!pkg) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#EBF1FA] text-[#1A438B] flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0E2247]">Holiday Package Not Found</h1>
        <p className="text-sm text-[#475569] max-w-md mx-auto">
          This package may be unpublished, archived, or the link may have changed. Browse our available holiday packages below.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={() => navigate('packages')}
            className="px-5 py-2.5 rounded-lg bg-[#0E2247] hover:bg-[#1A438B] text-white text-sm font-bold cursor-pointer"
          >
            Browse Holiday Packages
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

  const toggleDay = (num: number) => {
    setExpandedDays((prev) => (prev.includes(num) ? prev.filter((d) => d !== num) : [...prev, num]));
  };

  const expandAll = () => setExpandedDays(pkg.itinerary.map((d) => d.dayNumber));
  const collapseAll = () => setExpandedDays([]);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.includes('@')) {
      notify('Please enter your name, valid email, and phone number.', 'warning');
      return;
    }
    addInquiry({
      type: 'package',
      subject: `${pkg.title} (${pkg.nights}N/${pkg.days}D)`,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      travelers,
      travelDate,
      notes: notes.trim(),
    });
    setSubmitted(true);
    notify('Inquiry submitted. An advisor will contact you shortly.');
  };

  const related = publicState.packages
    .filter((p) => p.id !== pkg.id && p.status === 'Published')
    .sort((a, b) => {
      const aPreferred = pkg.relatedPackageIds?.includes(a.id) ? 1 : 0;
      const bPreferred = pkg.relatedPackageIds?.includes(b.id) ? 1 : 0;
      return bPreferred - aPreferred;
    })
    .slice(0, 3);

  return (
    <div>
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-[#64748B] flex-wrap">
          <button onClick={() => navigate('home')} className="hover:text-[#1A438B] cursor-pointer">Home</button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button onClick={() => navigate('packages')} className="hover:text-[#1A438B] cursor-pointer">Holiday Packages</button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#0E2247]">{pkg.title}</span>
        </div>
      </div>

      {/* Upper White Band: Title, Gallery & Quick Facts */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-2 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-2">
                <span className="inline-flex items-center gap-1 font-bold text-[#0E7490] uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5" />
                  {pkg.destination}, {pkg.country}
                </span>
                <span aria-hidden="true">·</span>
                <span>{pkg.isCruise ? 'Cruise Voyage' : `${pkg.collection} Collection`}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{pkg.nights} Nights / {pkg.days} Days</span>
              </div>
              <h1
                className="font-extrabold text-[#0E2247] tracking-tight leading-[1.1]"
                style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
              >
                {pkg.title}
              </h1>
            </div>
            <div className="md:text-right shrink-0">
              {pkg.showPrice === false ? (
                <>
                  <div className="text-xs text-[#64748B]">Flexible pricing</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#0E7490]">Request a Quote</div>
                  <div className="text-[11px] text-[#64748B]">{pkg.priceNote}</div>
                </>
              ) : (
                <>
                  <div className="text-xs text-[#64748B]">Starting from</div>
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#0E2247]">
                    SAR {pkg.startingPriceSAR.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[#64748B]">{pkg.priceNote}</div>
                </>
              )}
            </div>
          </div>

          {/* Interactive Image Gallery with Lightbox */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <button
              onClick={() => setLightboxOpen(true)}
              className="group relative lg:col-span-8 aspect-[16/10] lg:h-[440px] lg:aspect-auto rounded-2xl overflow-hidden bg-[#E2E8F0] cursor-zoom-in"
              aria-label="Open full-screen photo gallery"
            >
              <SmartImage
                src={gallery[selectedImage] || pkg.coverImage}
                alt={pkg.title}
                loading="eager"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E2247]/75 backdrop-blur-xs text-white text-xs font-semibold font-mono tabular-nums">
                <Maximize2 className="w-3.5 h-3.5" />
                {selectedImage + 1} / {gallery.length}
              </span>
            </button>
            <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-2 gap-3">
              {gallery.slice(0, 4).map((url, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`rounded-xl overflow-hidden transition-all h-24 lg:h-[214px] cursor-pointer ${
                    selectedImage === idx ? 'ring-2 ring-[#F58A27] ring-offset-2' : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={url} alt={`${pkg.title} photo ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Open Hairline Quick Facts Strip */}
          <div className="pt-5 pb-6 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x divide-[#E2E8F0]">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#1A438B] shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">Duration</div>
                <div className="text-sm font-bold text-[#0E2247] font-mono tabular-nums mt-0.5">{pkg.nights} Nights / {pkg.days} Days</div>
              </div>
            </div>
            <div className="flex items-start gap-3 lg:pl-6">
              <Calendar className="w-5 h-5 text-[#0E7490] shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">Best Season</div>
                <div className="text-sm font-bold text-[#0E2247] mt-0.5">{pkg.bestSeason}</div>
              </div>
            </div>
            <div className="flex items-start gap-3 lg:pl-6">
              <Building2 className="w-5 h-5 text-[#1A438B] shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">{pkg.isCruise ? 'Cabin' : 'Accommodation'}</div>
                <div className="text-sm font-bold text-[#0E2247] mt-0.5">{pkg.cabinCategory || pkg.hotelSummary}</div>
              </div>
            </div>
            <div className="flex items-start gap-3 lg:pl-6">
              <TrainFront className="w-5 h-5 text-[#F58A27] shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">{pkg.isCruise ? 'Embarkation' : 'Transport'}</div>
                <div className="text-sm font-bold text-[#0E2247] mt-0.5">{pkg.embarkationPort || pkg.transportSummary}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Band */}
      <section className="bg-[#F4F6FA] py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-10">
            {/* Overview */}
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0E2247] tracking-tight mb-3">Package Overview</h2>
              <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">{pkg.overview}</p>
            </div>

            {/* Highlights */}
            <div className="pt-8 border-t border-[#CBD5E1]/70">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0E2247] tracking-tight mb-4">Holiday Highlights</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pkg.highlights.map((h, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#334155]">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-1" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Day-by-Day Itinerary */}
            <div className="pt-8 border-t border-[#CBD5E1]/70">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0E2247] tracking-tight">Day-by-Day Itinerary</h2>
                  <p className="text-xs text-[#64748B] mt-0.5 font-mono tabular-nums">
                    {pkg.itinerary.length} scheduled days · Updated {pkg.updatedAt}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <button onClick={expandAll} className="text-[#1A438B] hover:text-[#F58A27] cursor-pointer">
                    Expand all
                  </button>
                  <span className="text-[#CBD5E1]">·</span>
                  <button onClick={collapseAll} className="text-[#64748B] hover:text-[#0E2247] cursor-pointer">
                    Collapse all
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] divide-y divide-[#E2E8F0] overflow-hidden">
                {pkg.itinerary.map((day) => {
                  const open = expandedDays.includes(day.dayNumber);
                  return (
                    <div key={day.id}>
                      <button
                        onClick={() => toggleDay(day.dayNumber)}
                        className={`w-full px-5 py-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          open ? 'bg-[#EBF1FA]/45' : 'bg-white hover:bg-[#F8FAFC]'
                        }`}
                        aria-expanded={open}
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <span className="font-mono tabular-nums text-xs font-extrabold text-[#F58A27] shrink-0 w-12">
                            DAY {String(day.dayNumber).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-bold text-[#0E2247] truncate">{day.title}</h3>
                            <p className="text-xs text-[#64748B] truncate">{day.location}</p>
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[#475569] shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                        />
                      </button>

                      <div className="accordion-panel" data-open={open}>
                        <div>
                          <div className="px-5 pb-5 pt-2 bg-white space-y-4">
                            <div className={`grid grid-cols-1 ${day.image ? 'md:grid-cols-12' : ''} gap-5 md:pl-16`}>
                              <div className={day.image ? 'md:col-span-8' : ''}>
                                <p className="text-sm text-[#334155] leading-relaxed">{day.description}</p>
                                {day.activities.length > 0 && (
                                  <ul className="mt-3 space-y-1.5">
                                    {day.activities.map((a, idx) => (
                                      <li key={idx} className="flex items-start gap-2 text-xs text-[#334155]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#F58A27] mt-1.5 shrink-0" />
                                        <span>{a}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                              {day.image && (
                                <div className="md:col-span-4 aspect-[4/3] rounded-xl overflow-hidden bg-[#E2E8F0]">
                                  <SmartImage src={day.image} alt={day.title} />
                                </div>
                              )}
                            </div>
                            {(day.meals || day.transport || day.stay) && (
                              <div className="pt-3 md:ml-16 border-t border-[#E2E8F0] flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#475569]">
                                {day.meals && <span><strong className="text-[#0E2247]">Meals:</strong> {day.meals}</span>}
                                {day.transport && <span><strong className="text-[#0E2247]">Transport:</strong> {day.transport}</span>}
                                {day.stay && <span><strong className="text-[#0E2247]">Stay:</strong> {day.stay}</span>}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inclusions & Exclusions */}
            <div className="pt-8 border-t border-[#CBD5E1]/70 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-extrabold text-[#0E2247] flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
                  Inclusions
                </h3>
                <ul className="space-y-2.5 text-sm text-[#334155]">
                  {pkg.inclusions.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-1" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#0E2247] flex items-center gap-2 mb-4">
                  <XCircle className="w-5 h-5 text-[#B45309]" />
                  Exclusions
                </h3>
                <ul className="space-y-2.5 text-sm text-[#334155]">
                  {pkg.exclusions.map((exc, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <XCircle className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-1" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Important Travel Info */}
            <div className="pt-8 border-t border-[#CBD5E1]/70 space-y-5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0E2247] tracking-tight">Important Travel Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <div className="font-bold text-[#0E2247] flex items-center gap-2 mb-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#1A438B]" /> Visa Requirements
                  </div>
                  <p className="text-[#475569] leading-relaxed text-xs sm:text-sm">{pkg.travelInfo.visaNote}</p>
                </div>
                <div>
                  <div className="font-bold text-[#0E2247] flex items-center gap-2 mb-1.5">
                    <Plane className="w-4 h-4 text-[#0E7490]" /> Flight Connections
                  </div>
                  <p className="text-[#475569] leading-relaxed text-xs sm:text-sm">{pkg.travelInfo.flightNote}</p>
                </div>
              </div>
              <div className="rounded-xl bg-[#0E2247] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold">Need Visa Assistance for {pkg.country}?</h3>
                  <p className="text-xs text-white/80 mt-0.5">Review our document checklist and appointment support guide.</p>
                </div>
                <button
                  onClick={() => navigate('service', 'visa-assistance')}
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Visa Guide
                </button>
              </div>
            </div>
          </div>

          {/* Sticky Right Contact Panel */}
          <aside id="contact-panel" className="lg:col-span-4 lg:sticky lg:top-[120px]">
            <div className="bg-white rounded-2xl shadow-sm ring-1 ring-[#E2E8F0] p-6">
              <div className="pb-4 mb-5 border-b border-[#E2E8F0]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Request a Live Quote</div>
                {pkg.showPrice === false ? (
                  <div className="text-2xl font-extrabold text-[#0E7490] mt-1">Quote on Request</div>
                ) : (
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0E2247] mt-1">
                    SAR {pkg.startingPriceSAR.toLocaleString()}
                  </div>
                )}
                <div className="text-[11px] text-[#64748B] mt-0.5">{pkg.priceNote}</div>
              </div>

              {submitted ? (
                <div className="p-5 rounded-xl bg-[#F0FDF4] text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto" />
                  <h3 className="text-sm font-bold text-[#14532D]">Quote Request Received</h3>
                  <p className="text-xs text-[#166534]">
                    Thank you, {fullName}. Our desk will reach out with live pricing for {travelDate}.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-xs font-semibold text-[#15803D] underline cursor-pointer mt-1"
                  >
                    Submit another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquiry} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Omar Al-Harbi"
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">Travel Date</label>
                      <input
                        type="date"
                        value={travelDate}
                        onChange={(e) => setTravelDate(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg font-mono tabular-nums focus:outline-none focus:border-[#1A438B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">Travellers</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={travelers}
                        onChange={(e) => setTravelers(Number(e.target.value))}
                        className="w-full px-2.5 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg font-mono tabular-nums focus:outline-none focus:border-[#1A438B]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+966 5X XXX XXXX"
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg font-mono tabular-nums focus:outline-none focus:border-[#1A438B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">Preferences (optional)</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add flights, connecting rooms, or upgrades..."
                      className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0E2247] hover:bg-[#1A438B] text-white text-sm font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Request Quote
                  </button>
                </form>
              )}

              <div className="pt-4 mt-5 border-t border-[#E2E8F0] space-y-2">
                <button
                  onClick={() => openContact(`${pkg.title} — WhatsApp`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  Chat on WhatsApp Support
                </button>
                <button
                  onClick={() => openContact(`${pkg.title} — Phone`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg ring-1 ring-[#E2E8F0] text-[#0E2247] hover:bg-[#F4F6FA] text-xs font-semibold font-mono tabular-nums transition-colors cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-[#1A438B]" />
                  {publicState.settings.phone}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Packages Band */}
      <section className="bg-white border-t border-[#E2E8F0] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0E2247] tracking-tight">Related Holiday Packages</h2>
            <button onClick={() => navigate('packages')} className="text-xs font-bold text-[#1A438B] hover:text-[#F58A27] cursor-pointer">
              View all packages →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((r) => (
              <button
                key={r.id}
                onClick={() => navigate('package-detail', r.slug)}
                className="group bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] overflow-hidden text-left hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#E2E8F0]">
                  <SmartImage src={r.coverImage} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#0E2247] truncate group-hover:text-[#1A438B]">{r.title}</h3>
                    <p className="text-xs text-[#64748B] font-mono tabular-nums mt-0.5">
                      {r.nights}N/{r.days}D · {r.showPrice === false ? 'Quote on Request' : `From SAR ${r.startingPriceSAR.toLocaleString()}`}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#F58A27] shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Full-Screen Image Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Package photo lightbox"
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            aria-label="Close gallery"
          >
            <X className="w-6 h-6" />
          </button>
          {gallery.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImage((i) => (i - 1 + gallery.length) % gallery.length);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImage((i) => (i + 1) % gallery.length);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                aria-label="Next photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <div className="max-w-5xl w-full max-h-[82vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <SmartImage
              src={gallery[selectedImage]}
              alt={`${pkg.title} photo ${selectedImage + 1}`}
              className="max-h-[76vh] w-auto max-w-full object-contain rounded-lg"
            />
            <div className="text-xs text-white/80 font-mono tabular-nums">
              {pkg.title} — Photo {selectedImage + 1} of {gallery.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
