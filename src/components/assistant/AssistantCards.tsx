import {
  ArrowRight,
  Compass,
  MapPin,
  Phone,
  Ship,
  FileText,
  Calendar,
} from 'lucide-react';
import { AiConciergeEmblem, WhatsAppIcon } from '../TravelSvgArt';
import {
  AssistanceActionType,
  AssistantMetaPayload,
  DestinationCardData,
  PackageCardData,
  ServiceCardData,
} from '../../assistant/types';
import { ScreenId } from '../../types';
import { SmartImage } from '../SmartImage';

interface AssistantCardsBlockProps {
  meta: AssistantMetaPayload;
  onNavigate: (screen: ScreenId, param?: string) => void;
  onContact: (subject: string) => void;
  isRtl: boolean;
}

function PackageCard({
  pkg,
  onNavigate,
  onContact,
  isRtl,
}: {
  pkg: PackageCardData;
  onNavigate: (screen: ScreenId, param?: string) => void;
  onContact: (subject: string) => void;
  isRtl: boolean;
}) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-xs hover:border-[#1A438B]/40 transition-colors">
      <div className="flex gap-3 p-2.5">
        <SmartImage
          src={pkg.coverImage}
          alt={pkg.title}
          className="w-20 h-20 rounded-lg object-cover shrink-0 bg-[#EEF2F7]"
        />
        <div className="min-w-0 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#0E7490]">
              {pkg.isCruise ? (
                <Ship className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : (
                <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
              )}
              <span>
                {pkg.nights}N/{pkg.days}D
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="truncate">{pkg.country}</span>
            </div>
            <h4 className="text-xs font-bold text-[#0E2247] leading-snug line-clamp-2 mt-0.5">
              {pkg.title}
            </h4>
          </div>
          <div className="flex items-baseline justify-between gap-2 mt-1.5">
            {pkg.showPrice && pkg.startingPriceSAR > 0 ? (
              <div className="flex items-baseline gap-1 min-w-0">
                <span className="text-[10px] text-[#64748B] font-medium">
                  {isRtl ? 'من' : 'From'}
                </span>
                <span className="text-xs font-extrabold font-mono tabular-nums text-[#0E2247] whitespace-nowrap">
                  SAR {pkg.startingPriceSAR.toLocaleString()}
                </span>
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-[#B45309]">
                {isRtl ? 'اطلب عرض سعر' : 'Request a Quote'}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 border-t border-[#E2E8F0] divide-x divide-[#E2E8F0] bg-[#F8FAFC]">
        <button
          type="button"
          onClick={() => onNavigate('package-detail', pkg.slug)}
          className="py-2 px-2.5 text-[11px] font-bold text-[#1A438B] hover:bg-[#EBF1FA] transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          <span>{isRtl ? 'عرض الباقة' : 'View Package'}</span>
          <ArrowRight className={`w-3 h-3 shrink-0 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onContact(pkg.title)}
          className="py-2 px-2.5 text-[11px] font-bold text-[#0E2247] hover:bg-[#FFF4EB] hover:text-[#B45309] transition-colors cursor-pointer"
        >
          {isRtl ? 'استفسر الآن' : 'Enquire Now'}
        </button>
      </div>
    </div>
  );
}

function DestinationCard({
  dst,
  onNavigate,
  isRtl,
}: {
  dst: DestinationCardData;
  onNavigate: (screen: ScreenId, param?: string) => void;
  isRtl: boolean;
}) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-xs hover:border-[#0E7490]/50 transition-colors">
      <div className="flex gap-3 p-2.5">
        <SmartImage
          src={dst.heroImage}
          alt={dst.name}
          className="w-16 h-16 rounded-lg object-cover shrink-0 bg-[#EEF2F7]"
        />
        <div className="min-w-0 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1 text-[10px] font-semibold text-[#64748B]">
              <MapPin className="w-3 h-3 text-[#F58A27] shrink-0" aria-hidden="true" />
              <span className="truncate">
                {dst.country}
                {dst.bestMonths ? ` · ${dst.bestMonths}` : ''}
              </span>
            </div>
            <h4 className="text-xs font-bold text-[#0E2247] leading-snug mt-0.5 truncate">
              {dst.name}
            </h4>
            <p className="text-[11px] text-[#475569] line-clamp-1 mt-0.5">{dst.tagline}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('destination', dst.slug)}
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#0E7490] hover:text-[#0E2247] transition-colors self-start cursor-pointer"
          >
            <span>{isRtl ? 'استكشف الوجهة' : 'Explore Destination'}</span>
            <ArrowRight className={`w-3 h-3 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function ServiceCard({
  srv,
  onNavigate,
  isRtl,
}: {
  srv: ServiceCardData;
  onNavigate: (screen: ScreenId, param?: string) => void;
  isRtl: boolean;
}) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 shadow-xs hover:border-[#1A438B]/40 transition-colors flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-[#1A438B] shrink-0" aria-hidden="true" />
          <h4 className="text-xs font-bold text-[#0E2247] truncate">{srv.name}</h4>
        </div>
        {srv.summary && (
          <p className="text-[11px] text-[#475569] leading-relaxed line-clamp-2 mt-1">
            {srv.summary}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onNavigate('service', srv.slug)}
        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EBF1FA] hover:bg-[#1A438B] text-[#1A438B] hover:text-white text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
      >
        <span>{isRtl ? 'التفاصيل' : 'Learn More'}</span>
      </button>
    </div>
  );
}

function ActionButton({
  action,
  onNavigate,
  onContact,
  isRtl,
}: {
  action: AssistanceActionType;
  onNavigate: (screen: ScreenId, param?: string) => void;
  onContact: (subject: string) => void;
  isRtl: boolean;
}) {
  if (action === 'whatsapp') {
    return (
      <button
        type="button"
        onClick={() => onContact('Azmeel AI — WhatsApp Support')}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-[11px] font-bold transition-colors cursor-pointer"
      >
        <WhatsAppIcon className="w-3.5 h-3.5" />
        <span>{isRtl ? 'واتساب' : 'WhatsApp'}</span>
      </button>
    );
  }
  if (action === 'call') {
    return (
      <button
        type="button"
        onClick={() => onContact('Azmeel AI — Phone Consultation')}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0E2247] hover:bg-[#1A438B] text-white text-[11px] font-bold transition-colors cursor-pointer"
      >
        <Phone className="w-3 h-3" aria-hidden="true" />
        <span>{isRtl ? 'اتصال بمستشار' : 'Call Desk'}</span>
      </button>
    );
  }
  if (action === 'customized') {
    return (
      <button
        type="button"
        onClick={() => onNavigate('customized')}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FFF4EB] hover:bg-[#F58A27] text-[#B45309] hover:text-white border border-[#F58A27]/30 text-[11px] font-bold transition-colors cursor-pointer"
      >
        <AiConciergeEmblem className="w-3.5 h-3.5" />
        <span>{isRtl ? 'رحلة مخصصة' : 'Customize Trip'}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onContact('Travel Consultant Request')}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EBF1FA] text-[#1A438B] border border-[#CBD5E1] text-[11px] font-bold transition-colors cursor-pointer"
    >
      <Compass className="w-3 h-3" aria-hidden="true" />
      <span>{isRtl ? 'طلب استشارة' : 'Enquire'}</span>
    </button>
  );
}

export function AssistantCardsBlock({
  meta,
  onNavigate,
  onContact,
  isRtl,
}: AssistantCardsBlockProps) {
  const hasPackages = meta.packages && meta.packages.length > 0;
  const hasDestinations = meta.destinations && meta.destinations.length > 0;
  const hasServices = meta.services && meta.services.length > 0;
  const hasActions = meta.actions && meta.actions.length > 0;

  if (!hasPackages && !hasDestinations && !hasServices && !hasActions) {
    return null;
  }

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="mt-2.5 space-y-2">
      {hasPackages && (
        <div className="space-y-2">
          {meta.packages.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              onNavigate={onNavigate}
              onContact={onContact}
              isRtl={isRtl}
            />
          ))}
        </div>
      )}

      {hasDestinations && (
        <div className="space-y-2">
          {meta.destinations.map((dst) => (
            <DestinationCard key={dst.id} dst={dst} onNavigate={onNavigate} isRtl={isRtl} />
          ))}
        </div>
      )}

      {hasServices && (
        <div className="space-y-2">
          {meta.services.map((srv) => (
            <ServiceCard key={srv.id} srv={srv} onNavigate={onNavigate} isRtl={isRtl} />
          ))}
        </div>
      )}

      {hasActions && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {meta.actions.map((act) => (
            <ActionButton
              key={act}
              action={act}
              onNavigate={onNavigate}
              onContact={onContact}
              isRtl={isRtl}
            />
          ))}
        </div>
      )}
    </div>
  );
}
