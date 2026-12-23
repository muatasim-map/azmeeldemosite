import React, { useEffect, useState } from 'react';
import { X, Monitor, Smartphone, Eye } from 'lucide-react';

interface DraftPreviewModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  allowDeviceToggle?: boolean;
  children: React.ReactNode;
}

export function DraftPreviewModal({
  open,
  onClose,
  title,
  subtitle = 'Isolated preview of unpublished draft edits — live visitors do not see these changes until you publish.',
  allowDeviceToggle = true,
  children,
}: DraftPreviewModalProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E2247]/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Draft preview: ${title}`}
    >
      <div
        className="bg-[#EEF2F7] rounded-2xl border border-[#CBD5E1] shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#FFF4EB] border-b border-[#F58A27]/30 px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Eye className="w-4 h-4 text-[#B45309] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#7C2D12] truncate">Draft Preview — {title}</div>
              <div className="text-[11px] text-[#9A3412] truncate hidden sm:block">{subtitle}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {allowDeviceToggle && (
              <div className="hidden sm:flex items-center bg-white/80 border border-[#F58A27]/25 rounded-lg p-0.5">
                <button
                  onClick={() => setDevice('desktop')}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    device === 'desktop' ? 'bg-[#1A438B] text-white' : 'text-[#475569]'
                  }`}
                  aria-label="Desktop preview"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDevice('mobile')}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    device === 'mobile' ? 'bg-[#1A438B] text-white' : 'text-[#475569]'
                  }`}
                  aria-label="Mobile preview"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#7C2D12] hover:bg-white/70 cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center">
          <div
            className={`w-full transition-all duration-200 ${
              device === 'mobile' ? 'max-w-[390px] border border-[#CBD5E1] rounded-2xl shadow-lg overflow-hidden bg-[#F4F6FA]' : 'max-w-full bg-[#F4F6FA] rounded-xl border border-[#CBD5E1] overflow-hidden shadow-xs'
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
