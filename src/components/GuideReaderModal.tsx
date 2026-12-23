import { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { WhatsAppIcon } from './TravelSvgArt';
import { TravelGuidePost } from '../types';
import { SmartImage } from './SmartImage';
import { useStore } from '../context/StoreContext';

interface GuideReaderModalProps {
  guide: TravelGuidePost | null;
  onClose: () => void;
}

export function GuideReaderModal({ guide, onClose }: GuideReaderModalProps) {
  const { publicState, navigate, openContact } = useStore();

  useEffect(() => {
    if (!guide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guide, onClose]);

  if (!guide) return null;

  const relatedDest = guide.relatedDestinationSlug
    ? publicState.destinations.find((d) => d.slug === guide.relatedDestinationSlug && d.status === 'Published')
    : undefined;

  const paragraphs = (guide.body || guide.summary)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1B3A]/65 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={guide.title}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 sm:h-72 bg-[#0E2247] shrink-0">
          <SmartImage src={guide.image} alt={guide.title} className="w-full h-full object-cover" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B3A]/90 via-[#0E2247]/35 to-transparent" />
          <button
            onClick={onClose}
            aria-label="Close guide"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-5 left-5 right-5 sm:left-7 sm:right-7 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#FBBF24] font-semibold mb-1.5">
              <span>{guide.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-white/85 font-normal">{guide.readTime}</span>
              <span aria-hidden="true">·</span>
              <span className="text-white/75 font-mono tabular-nums font-normal">Updated {guide.updatedAt}</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold leading-tight">{guide.title}</h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-4">
          <p className="text-base sm:text-[17px] text-[#0E2247] font-medium leading-relaxed border-b border-[#E2E8F0] pb-4">
            {guide.summary}
          </p>
          {paragraphs.map((para, idx) => (
            <p key={idx} className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
              {para}
            </p>
          ))}
        </div>

        <div className="px-5 sm:px-8 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-[#64748B]">
            Questions about this guide? Our {publicState.settings.officeCities} desk is happy to help.
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                onClose();
                openContact(`Guide Inquiry: ${guide.title}`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              Ask Advisor
            </button>
            {relatedDest ? (
              <button
                onClick={() => {
                  onClose();
                  navigate('destination', relatedDest.slug);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A438B] hover:bg-[#0E2247] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Explore {relatedDest.name}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => {
                  onClose();
                  navigate('destinations');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A438B] hover:bg-[#0E2247] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Browse Destinations
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
