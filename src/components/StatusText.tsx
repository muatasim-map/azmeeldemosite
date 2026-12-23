import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { PublishStatus } from '../types';
import { useStore } from '../context/StoreContext';

export function StatusLabel({ status }: { status: PublishStatus | string }) {
  const lower = status.toLowerCase();
  if (lower.includes('archived')) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
        {status}
      </span>
    );
  }
  if (lower.includes('unpublished') || lower.includes('pending')) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#F58A27]" aria-hidden="true" />
        {status}
      </span>
    );
  }
  if (lower.includes('draft') || lower.includes('hidden') || lower.includes('disabled')) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" />
        {status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
      {status}
    </span>
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-16 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto animate-slide-up flex items-start gap-2.5 bg-[#0E2247] text-white px-4 py-3 rounded-lg shadow-lg border border-white/10 text-sm"
        >
          {t.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />}
          {t.tone === 'warning' && <AlertTriangle className="w-4 h-4 text-[#F58A27] shrink-0 mt-0.5" />}
          {t.tone === 'info' && <Info className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />}
          <span className="flex-1 leading-snug">{t.message}</span>
          <button
            onClick={() => dismissToast(t.id)}
            className="text-white/60 hover:text-white transition-colors shrink-0 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
