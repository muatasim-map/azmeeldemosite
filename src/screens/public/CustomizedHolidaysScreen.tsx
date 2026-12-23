import { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  MapPin,
  CalendarDays,
  Building2,
  Plane,
  Compass,
  CheckCircle2,
  Send,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SmartImage } from '../../components/SmartImage';
import { RouteStepConnector, TravelBannerWatermark, WhatsAppIcon } from '../../components/TravelSvgArt';
import { IMG } from '../../data/seed';

export function CustomizedHolidaysScreen() {
  const { publicState, navigate, addInquiry, notify, openContact } = useStore();
  const [selectedStyle, setSelectedStyle] = useState('Family Holidays');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Form state
  const [destination, setDestination] = useState('Switzerland & Italy');
  const [duration, setDuration] = useState('8 Nights / 9 Days');
  const [hotelTier, setHotelTier] = useState('4★ Family / Connecting Rooms');
  const [travelers, setTravelers] = useState(4);
  const [travelDate, setTravelDate] = useState('2026-07-20');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const styles = [
    { name: 'Family Holidays', img: IMG.familyHoliday, desc: 'Connecting rooms & kid pacing.' },
    { name: 'Honeymoon Packages', img: IMG.bali, desc: 'Private pool villas & scenic stays.' },
    { name: 'Adventure Holidays', img: IMG.adventureHoliday, desc: 'Alpine glaciers & coastal peaks.' },
    { name: 'Beach Holidays', img: IMG.maldives, desc: 'Calm turquoise island sanctuaries.' },
    { name: 'Group Tours', img: IMG.medTerrace, desc: 'Private coaches & family blocks.' },
  ];

  const customizableElements = [
    { icon: MapPin, title: 'Destinations', desc: 'Combine two or more countries like Georgia + Azerbaijan or London + Paris.' },
    { icon: CalendarDays, title: 'Travel Duration', desc: 'Any trip length from a 4-night long weekend to a 3-week summer loop.' },
    { icon: Building2, title: 'Hotels & Villas', desc: 'Choose 4★ central city hotels, connecting suites, or private pool villas.' },
    { icon: Plane, title: 'Flights & Transport', desc: 'Direct flights, business cabins, private drivers, or panoramic rail passes.' },
    { icon: Compass, title: 'Experiences', desc: 'Private guides, theme park fast-tracks, cruises, and mountain cable cars.' },
  ];

  const processSteps = [
    { step: '01', title: 'Share Your Travel Brief', description: 'Pick destinations, trip style, hotel standard, and preferred departure window.' },
    { step: '02', title: 'Receive Custom Proposal', description: 'Our advisors send itemized hotel, transfer, and optional flight options within 1 business day.' },
    { step: '03', title: 'Refine & Travel Confidently', description: 'Adjust stops freely until ideal, then receive vouchers and 24/7 desk support.' },
  ];

  const popularToCustomize = publicState.destinations
    .filter((d) => d.status === 'Published')
    .sort((a, b) => (a.topCityOrder || 99) - (b.topCityOrder || 99))
    .slice(0, 4);

  const inspiration = publicState.packages
    .filter((p) => p.status === 'Published' && !p.isCruise)
    .slice(0, 3);

  const faqs = [
    { q: 'How quickly will I receive my tailored proposal?', a: `Our ${publicState.settings.officeCities} advisors send an initial itemized proposal with hotel and transfer options within one business day.` },
    { q: 'Can I book flights separately or bundle them?', a: 'Either works. We can quote land-only packages with airport transfers or bundle live airline fares from RUH, JED, or DMM.' },
    { q: 'Is visa support included with customized holidays?', a: 'Yes, once you confirm an itinerary, our team issues embassy-ready hotel vouchers and shares a tailored document checklist.' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.includes('@')) {
      notify('Please complete your name, valid email, and phone number.', 'warning');
      return;
    }
    addInquiry({
      type: 'customized',
      subject: `${selectedStyle} · ${destination} (${duration})`,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      travelers,
      travelDate,
      notes: `${hotelTier} — ${notes}`.trim(),
    });
    setSubmitted(true);
    notify('Custom itinerary brief submitted successfully.');
  };

  return (
    <div>
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-[#64748B]">
          <button onClick={() => navigate('home')} className="hover:text-[#1A438B] cursor-pointer">Home</button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#0E2247]">Customized Holiday Packages</span>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative h-[340px] sm:h-[400px] overflow-hidden bg-[#0E2247]">
        <SmartImage src={IMG.medTerrace} alt="Mediterranean coastal terrace overlooking turquoise bay" className="w-full h-full object-cover" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2247]/95 via-[#0E2247]/68 to-[#0E2247]/15" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-center text-white">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2.5">Tailor-Made Travel Desk</p>
          <h1
            className="font-extrabold tracking-tight leading-[1.08] max-w-2xl mb-3"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.25rem)' }}
          >
            Customized Holidays, Built Around Your Dates
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed mb-7">
            Mix destinations, hotel tiers, private drivers, and scenic trains into one seamless itinerary designed by our Saudi-based travel specialists.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#custom-request-form"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-white text-sm font-bold transition-colors"
            >
              Start Custom Request
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => openContact('Customized Holiday Desk')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/12 hover:bg-white/22 text-white text-sm font-semibold border border-white/25 cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#4ADE80]" /> Ask an Advisor
            </button>
          </div>
        </div>
      </section>

      {/* Band 1: Holiday Styles (White) */}
      <section className="bg-white py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E2247] tracking-tight">Customize Any Holiday Style</h2>
            <p className="text-sm text-[#475569] mt-1">Select a travel style below to pre-fill your custom trip brief.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {styles.map((st) => {
              const active = selectedStyle === st.name;
              return (
                <button
                  key={st.name}
                  onClick={() => setSelectedStyle(st.name)}
                  className={`group relative aspect-[3/4] rounded-2xl overflow-hidden text-left cursor-pointer transition-all ${
                    active ? 'ring-3 ring-[#F58A27] ring-offset-2 shadow-lg' : 'opacity-95 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={st.img} alt={st.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/92 via-[#0E2247]/25 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    {active && (
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#F58A27] mb-1">Selected</div>
                    )}
                    <h3 className="text-sm sm:text-base font-bold leading-snug">{st.name}</h3>
                    <p className="text-[11px] text-white/80 mt-0.5 leading-snug">{st.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 2: What You Can Customize (#F4F6FA Open Row) */}
      <section className="bg-[#F4F6FA] border-y border-[#E2E8F0] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E2247] tracking-tight mb-8">
            Every Part of Your Trip, Your Way
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            {customizableElements.map((el) => {
              const Icon = el.icon;
              return (
                <div key={el.title}>
                  <Icon className="w-6 h-6 text-[#1A438B] mb-3" />
                  <h3 className="text-sm font-bold text-[#0E2247] mb-1.5">{el.title}</h3>
                  <p className="text-xs text-[#475569] leading-relaxed">{el.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3: Popular Destinations to Customize (White) */}
      <section className="bg-white py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0E2247] tracking-tight">Popular Destinations to Customize</h2>
              <p className="text-sm text-[#475569] mt-1">Select a city to pre-fill your custom itinerary brief below.</p>
            </div>
            <button onClick={() => navigate('destinations')} className="text-xs font-bold text-[#1A438B] hover:text-[#F58A27] cursor-pointer">
              View all destinations →
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {popularToCustomize.map((d) => (
              <div key={d.id} className="group relative aspect-[4/3] rounded-2xl overflow-hidden shadow-xs">
                <SmartImage src={d.heroImage} alt={d.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/92 via-[#0E2247]/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white flex items-end justify-between gap-2">
                  <div>
                    <div className="text-base font-bold leading-tight">{d.name}</div>
                    <div className="text-[11px] text-white/80">{d.country}</div>
                  </div>
                  <button
                    onClick={() => {
                      setDestination(`${d.name}, ${d.country}`);
                      document.getElementById('custom-request-form')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F58A27] hover:bg-[#e07918] text-[11px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    Select
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Full-Bleed Dark 3-Step Process */}
      <section className="relative overflow-hidden bg-[#0E2247] text-white py-12 sm:py-14">
        <TravelBannerWatermark className="absolute inset-0 w-full h-full opacity-75" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F58A27] mb-2">Simple Process</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-8">How Customized Planning Works</h2>
          <div className="relative">
            <RouteStepConnector className="hidden md:block absolute -top-5 left-0 right-0 w-full h-11 opacity-65" />
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:divide-x divide-white/15">
            {processSteps.map((st, idx) => (
              <div key={st.step} className={idx > 0 ? 'md:pl-8' : ''}>
                <div className="font-mono tabular-nums text-3xl font-extrabold text-[#F58A27] leading-none mb-3">
                  {st.step}
                </div>
                <h3 className="text-base font-bold mb-1.5">{st.title}</h3>
                <p className="text-sm text-white/75 leading-relaxed">{st.description}</p>
              </div>
            ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Custom Request Form + Inspiration & FAQs (#F4F6FA) */}
      <section id="custom-request-form" className="bg-[#F4F6FA] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl shadow-xs ring-1 ring-[#E2E8F0] p-6 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0E2247] tracking-tight mb-1">
              Request a Custom Itinerary Proposal
            </h2>
            <p className="text-xs text-[#64748B] mb-6">
              Style selected: <strong className="text-[#1A438B]">{selectedStyle}</strong> · Advisors respond from {publicState.settings.officeCities}
            </p>

            {submitted ? (
              <div className="p-6 rounded-xl bg-[#F0FDF4] text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
                <h3 className="text-lg font-bold text-[#14532D]">Your Custom Brief is Saved</h3>
                <p className="text-sm text-[#166534] max-w-md mx-auto">
                  We received your request for <strong>{destination}</strong> ({duration}) for {travelers} travellers. Our advisor will send a tailored proposal to {email}.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-xs font-bold text-[#15803D] ring-1 ring-[#15803D]/30 rounded-lg hover:bg-[#DCFCE7] cursor-pointer"
                >
                  Create another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Preferred Destination(s)</label>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Duration</label>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                    >
                      <option>4 Nights / 5 Days</option>
                      <option>6 Nights / 7 Days</option>
                      <option>8 Nights / 9 Days</option>
                      <option>10–14 Nights</option>
                      <option>15+ Nights</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Departure Date</label>
                    <input
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg font-mono tabular-nums focus:outline-none focus:border-[#1A438B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Travellers</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={travelers}
                      onChange={(e) => setTravelers(Number(e.target.value))}
                      className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg font-mono tabular-nums focus:outline-none focus:border-[#1A438B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Hotel Preference</label>
                    <select
                      value={hotelTier}
                      onChange={(e) => setHotelTier(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                    >
                      <option>4★ Family / Connecting Rooms</option>
                      <option>5★ Luxury & Central</option>
                      <option>Private Pool Villas</option>
                      <option>Value 3★–4★</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+966 5X XXX XXXX"
                      className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg font-mono tabular-nums focus:outline-none focus:border-[#1A438B]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Special Requests & Notes</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mention preferred airlines, child ages, visa needs, halal dining, or private driver requests..."
                    className="w-full px-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1A438B]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0E2247] hover:bg-[#1A438B] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Submit Custom Trip Brief
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div>
              <h3 className="text-lg font-extrabold text-[#0E2247] tracking-tight mb-4">Tailor-Made Inspiration</h3>
              <div className="divide-y divide-[#CBD5E1]/70 border-y border-[#CBD5E1]/70">
                {inspiration.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate('package-detail', item.slug)}
                    className="group w-full flex items-center gap-4 py-3.5 text-left cursor-pointer"
                  >
                    <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0 bg-[#E2E8F0]">
                      <SmartImage src={item.coverImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#0E2247] group-hover:text-[#1A438B] truncate">{item.title}</div>
                      <div className="text-xs text-[#64748B] font-mono tabular-nums mt-0.5">
                        {item.nights}N/{item.days}D · {item.country}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#F58A27] shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-[#0E2247] tracking-tight mb-3">Common Questions</h3>
              <div className="divide-y divide-[#CBD5E1]/70 border-y border-[#CBD5E1]/70">
                {faqs.map((f, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={idx}>
                      <button
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="w-full py-3.5 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-bold text-[#0E2247] cursor-pointer hover:text-[#1A438B]"
                        aria-expanded={open}
                      >
                        <span>{f.q}</span>
                        <ChevronDown className={`w-4 h-4 shrink-0 text-[#64748B] transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                      </button>
                      <div className="accordion-panel" data-open={open}>
                        <div>
                          <div className="pb-3.5 text-xs text-[#475569] leading-relaxed">
                            {f.a}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
