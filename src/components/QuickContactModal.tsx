import { useEffect, useState } from 'react';
import { X, Phone, Mail, MapPin, Clock, CheckCircle2, Send } from 'lucide-react';
import { WhatsAppIcon } from './TravelSvgArt';
import { useStore } from '../context/StoreContext';

export function QuickContactModal() {
  const { publicState, contactOpen, contactSubject, closeContact, addInquiry, notify } = useStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isAr, setIsAr] = useState(
    () => typeof document !== 'undefined' && document.documentElement.lang === 'ar'
  );

  useEffect(() => {
    const onLangChange = (e: Event) => {
      const next = (e as CustomEvent<{ lang?: string }>).detail?.lang;
      setIsAr(next === 'ar');
    };
    window.addEventListener('azmeel-lang-change', onLangChange);
    return () => window.removeEventListener('azmeel-lang-change', onLangChange);
  }, []);

  useEffect(() => {
    if (!contactOpen) return;
    setSubmitted(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeContact();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [contactOpen, closeContact]);

  if (!contactOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.includes('@')) {
      notify('Please enter your name, valid email, and phone number.', 'warning');
      return;
    }
    addInquiry({
      type: 'general',
      subject: contactSubject,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      travelers: 2,
      travelDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      notes: notes.trim() || 'Requested callback via travel desk.',
    });
    setSubmitted(true);
    notify('Callback request sent to our travel desk.');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E2247]/65 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
      onClick={closeContact}
      role="dialog"
      aria-modal="true"
      aria-label="Contact Azmeel Travels"
    >
      <div
        className="bg-white rounded-2xl border border-[#CBD5E1] shadow-2xl w-full max-w-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-5 bg-[#0E2247] text-white p-6 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-[#F58A27] mb-1">
              {isAr ? 'مكتب السفر المباشر' : 'Direct Travel Desk'}
            </p>
            <h2 className="text-xl font-bold leading-tight">
              {isAr ? 'تحدث مع مستشارينا' : 'Speak With Our Advisors'}
            </h2>
            <p className="text-xs text-white/75 mt-2 leading-relaxed">
              {isAr
                ? 'احصل على أسعار الطيران المباشرة وتوصيات الفنادق العائلية ودعم متطلبات التأشيرة.'
                : 'Get live flight fares, family hotel recommendations, or visa checklist support from our licensed Saudi desks.'}
            </p>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#F58A27] shrink-0 mt-0.5" />
              <div>
                <div className="text-white/60">{isAr ? 'الهاتف' : 'Phone'}</div>
                <div className="font-mono tabular-nums font-semibold">{publicState.settings.phone}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <WhatsAppIcon className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
              <div>
                <div className="text-white/60">{isAr ? 'واتساب' : 'WhatsApp'}</div>
                <div className="font-mono tabular-nums font-semibold">{publicState.settings.whatsapp}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#F58A27] shrink-0 mt-0.5" />
              <div>
                <div className="text-white/60">Email</div>
                <div className="font-semibold break-all">{publicState.settings.email}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#F58A27] shrink-0 mt-0.5" />
              <div>
                <div className="text-white/60">Offices</div>
                <div>{publicState.settings.officeCities}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#F58A27] shrink-0 mt-0.5" />
              <div>
                <div className="text-white/60">Hours</div>
                <div>{publicState.settings.hours}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 p-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="min-w-0">
              <h3 className="text-base font-bold text-[#0F172A]">Request a Quick Callback</h3>
              <p className="text-xs text-[#64748B] truncate">Topic: {contactSubject}</p>
            </div>
            <button
              onClick={closeContact}
              className="p-1.5 rounded-lg text-[#475569] hover:bg-[#EEF2F7] cursor-pointer"
              aria-label="Close contact dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
              <h4 className="text-base font-bold text-[#14532D]">Request Sent</h4>
              <p className="text-xs text-[#166534] max-w-xs mx-auto leading-relaxed">
                Thank you, {fullName}. An advisor will contact you on {phone} regarding {contactSubject}.
              </p>
              <button
                onClick={closeContact}
                className="px-4 py-2 text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] rounded-lg cursor-pointer"
              >
                Back to Browsing
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {isAr ? 'الاسم الكامل' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isAr ? 'اسمك الكامل' : 'Your full name'}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    {isAr ? 'الهاتف / واتساب' : 'Phone / WhatsApp'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+966 5X XXX XXXX"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono tabular-nums"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    {isAr ? 'البريد الإلكتروني' : 'Email'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {isAr ? 'كيف يمكننا مساعدتك؟' : 'How can we help?'}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    isAr
                      ? 'شاركنا وجهتك المفضلة أو التواريخ أو سؤالك...'
                      : 'Share preferred destination, dates, or visa question...'
                  }
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1A438B] hover:bg-[#0E2247] text-white text-sm font-bold rounded-lg transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Request Callback
              </button>
              <p className="text-[11px] text-[#64748B] text-center">
                No instant charges — live quotes are confirmed directly by our advisors.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
