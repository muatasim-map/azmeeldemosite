import React, { useState } from 'react';
import { ArrowLeft, Database, Info, LockKeyhole, ShieldAlert } from 'lucide-react';
import {
  DEMO_MODE_DISCLAIMER,
  isDemoModeEnabled,
  readClientPreferences,
  writeClientPreferences,
} from '../config/appConfig';
import { useStore } from '../context/StoreContext';

/**
 * Guards CMS routes in client-demonstration deployments.
 * Explicitly discloses that browser-local IndexedDB mode is NOT production authentication.
 */
export function CmsDemoGate({ children }: { children: React.ReactNode }) {
  const { navigate } = useStore();
  const demoEnabled = isDemoModeEnabled();
  const [acknowledged, setAcknowledged] = useState<boolean>(() =>
    Boolean(readClientPreferences().demoNoticeAcknowledged)
  );

  if (!demoEnabled) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#CBD5E1] p-7 text-center space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#EBF1FA] text-[#1A438B] flex items-center justify-center mx-auto">
            <LockKeyhole className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-[#0E2247]">CMS Demonstration Mode Disabled</h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              This deployment has disabled browser-local CMS access (<code className="font-mono text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">VITE_ENABLE_DEMO_CMS=false</code>).
              Production employee editing will be enabled after Supabase Auth and database integration.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Public Website
          </button>
        </div>
      </div>
    );
  }

  const handleContinue = () => {
    writeClientPreferences({ demoNoticeAcknowledged: true });
    setAcknowledged(true);
  };

  return (
    <>
      {children}
      {!acknowledged && (
        <div
          className="fixed inset-0 z-50 bg-[#0E2247]/65 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-mode-title"
        >
          <div className="max-w-lg w-full bg-white rounded-2xl border border-[#CBD5E1] shadow-2xl overflow-hidden animate-slide-up">
            <div className="bg-[#0E2247] text-white px-6 py-4 flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#F58A27] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-white" />
              </span>
              <div>
                <h2 id="demo-mode-title" className="text-base font-extrabold leading-tight">
                  CMS Demonstration Mode
                </h2>
                <p className="text-xs text-white/75">Local browser workspace (IndexedDB)</p>
              </div>
            </div>
            <div className="p-6 space-y-4 text-sm text-[#334155] leading-relaxed">
              <p>{DEMO_MODE_DISCLAIMER}</p>
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 text-xs text-[#475569]">
                <div className="flex items-start gap-2">
                  <Database className="w-4 h-4 text-[#1A438B] shrink-0 mt-0.5" />
                  <span>
                    Edits, uploaded images, and inquiry records persist only in this browser&apos;s IndexedDB.
                    Use <strong>Settings → Export Workspace Backup</strong> to transfer changes.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-[#0E7490] shrink-0 mt-0.5" />
                  <span>
                    Do not enter real customer passport numbers, payment details, or sensitive records during demonstration.
                    Multi-user authentication and shared storage will be added with Supabase.
                  </span>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[#475569] border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] cursor-pointer"
              >
                Back to Website
              </button>
              <button
                type="button"
                onClick={handleContinue}
                className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                Enter Demo CMS
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
