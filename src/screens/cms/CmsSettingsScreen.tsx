import { useEffect, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  CheckCircle2,
  RotateCcw,
  Image as ImageIcon,
  Info,
  AlertTriangle,
  Sparkles,
  Plus,
  Trash2,
  ShieldCheck,
  Download,
  Upload,
  RefreshCw,
} from 'lucide-react';
import { useRef } from 'react';
import { ScreenId } from '../../types';

interface AssistantHealthResponse {
  configured: boolean;
  enabled: boolean;
  model: string;
  thinkingLevel: string;
  mode: string;
}
import { useStore } from '../../context/StoreContext';
import { MediaLibraryModal } from '../../components/MediaLibraryModal';
import { SmartImage } from '../../components/SmartImage';
import {
  AssistantKnowledgeCategories,
  AssistantSettings,
  ChatLanguagePref,
  DEFAULT_ASSISTANT_SETTINGS,
} from '../../assistant/types';
import { resolveAssistantSettings } from '../../assistant/knowledgePayload';

type SettingsTab = 'navigation' | 'services' | 'general' | 'contact' | 'footer' | 'seo' | 'assistant';

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'navigation', label: 'Navigation' },
  { id: 'services', label: 'Service Availability' },
  { id: 'general', label: 'Branding & General' },
  { id: 'contact', label: 'Contact & Corporate' },
  { id: 'footer', label: 'Footer & Social' },
  { id: 'seo', label: 'Default SEO' },
  { id: 'assistant', label: 'AI Assistant' },
];

const KNOWLEDGE_CATEGORY_OPTIONS: { key: keyof AssistantKnowledgeCategories; label: string; desc: string }[] = [
  { key: 'packages', label: 'Holiday Packages', desc: 'Published packages, prices, itineraries & inclusions.' },
  { key: 'cruises', label: 'Cruise Holidays', desc: 'Published cruise sailings, ports & cabin info.' },
  { key: 'destinations', label: 'Destinations & Guides', desc: 'Published country/city overview guides & best months.' },
  { key: 'services', label: 'Travel Services', desc: 'Active visa, IDP, flight & corporate service pages.' },
  { key: 'offers', label: 'Offers & Campaigns', desc: 'Published seasonal offers and active hero campaigns.' },
  { key: 'guides', label: 'Travel Guide Articles', desc: 'Published inspiration articles and summaries.' },
  { key: 'faqs', label: 'Service FAQs', desc: 'Published FAQ answers inside active service pages.' },
  { key: 'contact', label: 'Office & Contact Info', desc: 'Approved phone, WhatsApp, email, cities & hours.' },
];

export function CmsSettingsScreen({ initialTab }: { initialTab?: string }) {
  const {
    state,
    hasUnpublishedChanges,
    pendingChangesCount,
    updateNavItems,
    updateService,
    updateSettings,
    publishAllChanges,
    discardDraftChanges,
    resetDemoData,
    exportBackup,
    importBackup,
    notify,
  } = useStore();

  const [tab, setTab] = useState<SettingsTab>(
    initialTab === 'general'
      ? 'general'
      : initialTab === 'assistant'
        ? 'assistant'
        : 'navigation'
  );
  const [mediaOpen, setMediaOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [newStarter, setNewStarter] = useState('');
  const [assistantHealth, setAssistantHealth] = useState<AssistantHealthResponse | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [importing, setImporting] = useState(false);
  const importFileRef = useRef<HTMLInputElement>(null);

  const checkAssistantHealth = async () => {
    setCheckingHealth(true);
    try {
      const res = await fetch('/api/assistant/health', { cache: 'no-store' });
      if (!res.ok) throw new Error('Health endpoint unavailable');
      const data = (await res.json()) as AssistantHealthResponse;
      setAssistantHealth(data);
    } catch {
      setAssistantHealth(null);
      notify('Unable to reach AI health endpoint.', 'warning');
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    if (initialTab === 'general') setTab('general');
    if (initialTab === 'navigation') setTab('navigation');
    if (initialTab === 'assistant') setTab('assistant');
  }, [initialTab]);

  useEffect(() => {
    if (tab === 'assistant') {
      void checkAssistantHealth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      await importBackup(parsed);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Invalid backup JSON file.', 'warning');
    } finally {
      setImporting(false);
      if (importFileRef.current) importFileRef.current.value = '';
    }
  };

  const sortedNav = [...state.navItems].sort((a, b) => a.order - b.order);

  const moveNav = (idx: number, delta: number) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= sortedNav.length) return;
    const copy = [...sortedNav];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    updateNavItems(copy);
  };

  const toggleNav = (id: string) => {
    updateNavItems(sortedNav.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item)));
  };

  const updateNavLabel = (id: string, label: string) => {
    updateNavItems(sortedNav.map((item) => (item.id === id ? { ...item, label } : item)));
  };

  const patchSettings = (partial: Partial<typeof state.settings>) => {
    updateSettings({ ...state.settings, ...partial });
  };

  const assistant = resolveAssistantSettings(state);
  const patchAssistant = (partial: Partial<AssistantSettings>) => {
    patchSettings({
      assistant: {
        ...assistant,
        ...partial,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] pb-12">
      <header className="sticky top-0 z-20 bg-white border-b border-[#CBD5E1] px-4 sm:px-6 py-4">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0E2247]">Navigation & Website Settings</h1>
            <p className="text-xs text-[#475569] mt-0.5">
              Control public navigation, service availability, branding, contact channels, footer links, and default SEO.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hasUnpublishedChanges && (
              <button
                onClick={discardDraftChanges}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#475569] bg-white border border-[#CBD5E1] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Discard Draft
              </button>
            )}
            <button
              onClick={publishAllChanges}
              disabled={!hasUnpublishedChanges}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#F58A27] hover:bg-[#E07616] disabled:opacity-45 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Save & Publish{pendingChangesCount > 0 ? ` (${pendingChangesCount})` : ''}
            </button>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto mt-3 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                tab === t.id ? 'bg-[#0E2247] text-white' : 'text-[#475569] hover:bg-[#F1F5F9]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* NAVIGATION TAB */}
        {tab === 'navigation' && (
          <div className="space-y-5">
            {/* Live Header Preview */}
            <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
                Draft Header Preview
              </div>
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-4 py-3 flex items-center justify-between gap-4 overflow-x-auto">
                <span className="font-extrabold text-[#0E2247] text-sm whitespace-nowrap">{state.settings.brandName}</span>
                <div className="flex items-center gap-4 text-xs font-semibold text-[#334155]">
                  {sortedNav
                    .filter((i) => i.visible)
                    .map((i) => (
                      <span key={i.id} className="whitespace-nowrap">
                        {i.label}
                      </span>
                    ))}
                </div>
                <span className="px-2.5 py-1 rounded bg-[#1A438B] text-white text-[10px] font-bold whitespace-nowrap">
                  Corporate Login
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#0E7490] shrink-0" />
                  Hiding a seasonal menu item (such as Cruises) removes it from the header without deleting its landing page.
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateNavItems([
                      ...sortedNav,
                      {
                        id: `nav-${Date.now()}`,
                        order: sortedNav.length + 1,
                        label: 'New Link',
                        path: '/packages',
                        targetScreen: 'packages',
                        visible: true,
                        pageStatus: 'Active',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1A438B] hover:bg-[#0E2247] text-white font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Menu Item
                </button>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {sortedNav.map((item, idx) => (
                  <div key={item.id} className="px-5 py-3.5 flex flex-wrap items-center gap-3">
                    <span className="w-6 text-center font-mono text-xs font-bold text-[#64748B]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateNavLabel(item.id, e.target.value)}
                      className="flex-1 min-w-[140px] px-3 py-1.5 text-sm font-semibold bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                    <select
                      value={item.targetScreen}
                      onChange={(e) =>
                        updateNavItems(
                          sortedNav.map((n) =>
                            n.id === item.id
                              ? { ...n, targetScreen: e.target.value as ScreenId, path: `/${e.target.value}` }
                              : n
                          )
                        )
                      }
                      className="px-2.5 py-1.5 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    >
                      <option value="home">Home</option>
                      <option value="packages">Packages</option>
                      <option value="destinations">Destinations</option>
                      <option value="customized">Customized</option>
                      <option value="service">Service Page</option>
                    </select>
                    {item.targetScreen === 'service' && (
                      <select
                        value={item.targetParam || ''}
                        onChange={(e) =>
                          updateNavItems(
                            sortedNav.map((n) =>
                              n.id === item.id ? { ...n, targetParam: e.target.value || undefined } : n
                            )
                          )
                        }
                        className="px-2.5 py-1.5 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      >
                        <option value="">Choose service...</option>
                        {state.services.map((s) => (
                          <option key={s.id} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    )}
                    {item.isSeasonal && (
                      <span className="text-[10px] font-bold uppercase text-[#B45309] px-2 py-0.5 rounded bg-[#FFF4EB]">
                        Seasonal
                      </span>
                    )}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveNav(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded hover:bg-[#F1F5F9] disabled:opacity-30 cursor-pointer"
                        aria-label="Move up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => moveNav(idx, 1)}
                        disabled={idx === sortedNav.length - 1}
                        className="p-1.5 rounded hover:bg-[#F1F5F9] disabled:opacity-30 cursor-pointer"
                        aria-label="Move down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleNav(item.id)}
                        className={`p-1.5 rounded cursor-pointer ${
                          item.visible ? 'text-[#15803D] hover:bg-[#DCFCE7]' : 'text-[#94A3B8] hover:bg-[#F1F5F9]'
                        }`}
                        aria-label={item.visible ? 'Hide item' : 'Show item'}
                      >
                        {item.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => updateNavItems(sortedNav.filter((n) => n.id !== item.id))}
                        disabled={sortedNav.length <= 1}
                        className="p-1.5 rounded text-[#B91C1C] hover:bg-[#FEE2E2] disabled:opacity-30 cursor-pointer"
                        aria-label="Delete menu item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SERVICE AVAILABILITY MATRIX */}
        {tab === 'services' && (
          <div className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0E2247]">Independent Visibility Matrix</h2>
              <p className="text-xs text-[#64748B]">
                Control each service&apos;s dedicated page, header presence, and homepage shortcut independently.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3">Service</th>
                    <th className="px-4 py-3 text-center">Page Active</th>
                    <th className="px-4 py-3 text-center">In Header</th>
                    <th className="px-4 py-3 text-center">On Homepage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {state.services.map((srv) => (
                    <tr key={srv.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3 font-semibold text-[#0F172A]">{srv.name}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={srv.pageActive}
                          onChange={(e) =>
                            updateService({ ...srv, pageActive: e.target.checked, status: 'Unpublished Changes' })
                          }
                          className="accent-[#1A438B] w-4 h-4 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={srv.showInHeader}
                          onChange={(e) =>
                            updateService({ ...srv, showInHeader: e.target.checked, status: 'Unpublished Changes' })
                          }
                          className="accent-[#1A438B] w-4 h-4 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={srv.showOnHomepage}
                          onChange={(e) =>
                            updateService({ ...srv, showOnHomepage: e.target.checked, status: 'Unpublished Changes' })
                          }
                          className="accent-[#1A438B] w-4 h-4 cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BRANDING & GENERAL */}
        {tab === 'general' && (
          <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Brand Name</label>
              <input
                type="text"
                value={state.settings.brandName}
                onChange={(e) => patchSettings({ brandName: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Business Hours</label>
              <input
                type="text"
                value={state.settings.hours}
                onChange={(e) => patchSettings({ hours: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#334155] mb-1">Brand Tagline</label>
              <input
                type="text"
                value={state.settings.tagline}
                onChange={(e) => patchSettings({ tagline: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#334155] mb-1">Office Cities</label>
              <input
                type="text"
                value={state.settings.officeCities}
                onChange={(e) => patchSettings({ officeCities: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
          </div>
        )}

        {/* CONTACT & CORPORATE */}
        {tab === 'contact' && (
          <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Primary Phone</label>
              <input
                type="text"
                value={state.settings.phone}
                onChange={(e) => patchSettings({ phone: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={state.settings.whatsapp}
                onChange={(e) => patchSettings({ whatsapp: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Contact Email</label>
              <input
                type="email"
                value={state.settings.email}
                onChange={(e) => patchSettings({ email: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Corporate Portal URL</label>
              <input
                type="url"
                value={state.settings.corporateLoginUrl}
                onChange={(e) => patchSettings({ corporateLoginUrl: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
          </div>
        )}

        {/* FOOTER & SOCIAL */}
        {tab === 'footer' && (
          <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Footer Copyright Text</label>
              <input
                type="text"
                value={state.settings.footerCopyright}
                onChange={(e) => patchSettings({ footerCopyright: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
              {(['instagram', 'x', 'linkedin', 'youtube'] as const).map((net) => (
                <div key={net}>
                  <label className="block text-xs font-bold text-[#334155] mb-1 capitalize">{net} URL</label>
                  <input
                    type="url"
                    value={state.settings.socialLinks[net]}
                    onChange={(e) =>
                      patchSettings({
                        socialLinks: { ...state.settings.socialLinks, [net]: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DEFAULT SEO & RESET */}
        {tab === 'seo' && (
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Default SEO Title</label>
                <input
                  type="text"
                  value={state.settings.defaultSeoTitle}
                  onChange={(e) => patchSettings({ defaultSeoTitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Default Meta Description</label>
                <textarea
                  rows={3}
                  value={state.settings.defaultSeoDescription}
                  onChange={(e) => patchSettings({ defaultSeoDescription: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Default Social Share Image (OG)</label>
                <div className="flex flex-col sm:flex-row gap-3 items-start">
                  <SmartImage
                    src={state.settings.defaultOgImage}
                    alt="Default OG Image"
                    className="w-40 h-24 rounded-lg object-cover border border-[#CBD5E1]"
                  />
                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="text"
                      value={state.settings.defaultOgImage}
                      onChange={(e) => patchSettings({ defaultOgImage: e.target.value })}
                      className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                    <button
                      onClick={() => setMediaOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      Choose / Upload
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Backup & Restore */}
            <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-[#0E2247]">Portable Workspace &amp; Media Backup</h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Download a versioned JSON bundle containing CMS content, local inquiries, and compressed uploaded media blobs, or restore a backup into draft.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void exportBackup()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON Backup
                </button>
                <input
                  ref={importFileRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => importFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {importing ? 'Importing...' : 'Import Into Draft'}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#0E2247]">Reset Workspace Content</h3>
                  <p className="text-xs text-[#64748B]">
                    Restores packages, campaigns, destinations, homepage sections, and settings to defaults. Customer inquiries are preserved.
                  </p>
                </div>
              </div>
              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-[#B91C1C] bg-[#FEE2E2] hover:bg-[#FECACA] cursor-pointer"
                >
                  Reset Demo Data
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      void resetDemoData();
                      setConfirmReset(false);
                    }}
                    className="px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#B91C1C] cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        {/* AI ASSISTANT SETTINGS */}
        {tab === 'assistant' && (
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF4EB] flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5 text-[#F58A27]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#0E2247]">Azmeel AI Travel Assistant</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Configure the public floating travel consultant. Draft edits go live only after you click <strong>Save &amp; Publish</strong>.
                    </p>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={assistant.enabled}
                    onChange={(e) => patchAssistant({ enabled: e.target.checked })}
                    className="accent-[#15803D] w-4 h-4 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#0E2247]">
                    {assistant.enabled ? 'Enabled on public site' : 'Disabled'}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Display Name</label>
                  <input
                    type="text"
                    value={assistant.displayName}
                    onChange={(e) => patchAssistant({ displayName: e.target.value })}
                    placeholder="Azmeel AI"
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">
                    Default Response Language
                  </label>
                  <select
                    value={assistant.preferredLanguage}
                    onChange={(e) =>
                      patchAssistant({ preferredLanguage: e.target.value as ChatLanguagePref })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  >
                    <option value="auto">Auto-detect (English / Arabic)</option>
                    <option value="en">English default</option>
                    <option value="ar">Arabic default (RTL bubbles)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#334155] mb-1">Welcome Message</label>
                  <textarea
                    rows={3}
                    value={assistant.welcomeMessage}
                    onChange={(e) => patchAssistant({ welcomeMessage: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#334155] mb-1">
                    Human Assistance Handoff Message
                  </label>
                  <textarea
                    rows={2}
                    value={assistant.handoffMessage}
                    onChange={(e) => patchAssistant({ handoffMessage: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Suggested Conversation Starters */}
            <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#0E2247]">Suggested Conversation Starters</h3>
                  <p className="text-xs text-[#64748B]">
                    Starters tied to hidden services or unpublished categories are automatically filtered out on the public site.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    patchAssistant({ suggestedStarters: [...DEFAULT_ASSISTANT_SETTINGS.suggestedStarters] })
                  }
                  className="text-xs font-semibold text-[#1A438B] hover:underline cursor-pointer"
                >
                  Reset defaults
                </button>
              </div>

              <div className="space-y-2">
                {assistant.suggestedStarters.map((starter, idx) => (
                  <div key={`${idx}-${starter.slice(0, 8)}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={starter}
                      onChange={(e) => {
                        const next = [...assistant.suggestedStarters];
                        next[idx] = e.target.value;
                        patchAssistant({ suggestedStarters: next });
                      }}
                      className="flex-1 px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = assistant.suggestedStarters.filter((_, i) => i !== idx);
                        patchAssistant({ suggestedStarters: next });
                      }}
                      aria-label="Remove starter"
                      className="p-2 rounded-lg text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newStarter}
                  onChange={(e) => setNewStarter(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newStarter.trim()) {
                      e.preventDefault();
                      patchAssistant({
                        suggestedStarters: [...assistant.suggestedStarters, newStarter.trim()],
                      });
                      setNewStarter('');
                    }
                  }}
                  placeholder="Add a new conversation starter..."
                  className="flex-1 px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg"
                />
                <button
                  type="button"
                  disabled={!newStarter.trim()}
                  onClick={() => {
                    if (!newStarter.trim()) return;
                    patchAssistant({
                      suggestedStarters: [...assistant.suggestedStarters, newStarter.trim()],
                    });
                    setNewStarter('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </div>

            {/* Knowledge Categories */}
            <div className="bg-white rounded-xl border border-[#CBD5E1] p-6 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#0E2247]">Allowed Published Knowledge Categories</h3>
                <p className="text-xs text-[#64748B]">
                  Choose which published content types the assistant may consult. Drafts, archived items, and customer inquiries are always excluded.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {KNOWLEDGE_CATEGORY_OPTIONS.map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-start gap-3 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={assistant.allowedCategories[opt.key]}
                      onChange={(e) =>
                        patchAssistant({
                          allowedCategories: {
                            ...assistant.allowedCategories,
                            [opt.key]: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#1A438B] w-4 h-4 mt-0.5 cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-bold text-[#0E2247]">{opt.label}</div>
                      <div className="text-[11px] text-[#64748B]">{opt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Live Server Credential & Knowledge Status */}
            <div className="bg-[#EBF1FA] rounded-xl border border-[#CBD5E1] p-4 flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3 max-w-2xl">
                <ShieldCheck className="w-5 h-5 text-[#1A438B] shrink-0 mt-0.5" />
                <div className="text-xs text-[#1E293B] leading-relaxed space-y-1">
                  <div>
                    <strong className="text-[#0E2247]">Serverless Gemini API endpoint:</strong>{' '}
                    {assistantHealth ? (
                      !assistantHealth.enabled ? (
                        <span className="font-bold text-[#B45309]">Disabled via AI_ASSISTANT_ENABLED=false</span>
                      ) : assistantHealth.configured ? (
                        <span className="font-bold text-[#15803D]">Ready ({assistantHealth.model} · {assistantHealth.thinkingLevel} thinking)</span>
                      ) : (
                        <span className="font-bold text-[#B45309]">Awaiting GEMINI_API_KEY in server environment variables</span>
                      )
                    ) : (
                      <span className="text-[#475569]">Click Check Status to verify endpoint readiness.</span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#475569]">
                    Demo context mode: the widget sends a sanitized published-only catalog snapshot to <code className="font-mono">/api/assistant/chat</code>; drafts and inquiries are excluded. Authoritative server-side retrieval will move to Supabase after client approval.
                  </div>
                  <div className="text-[11px] text-[#475569]">
                    API credentials are read exclusively on the server and never exposed to browsers.
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={checkingHealth}
                onClick={() => void checkAssistantHealth()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] hover:border-[#1A438B] text-xs font-bold text-[#0E2247] disabled:opacity-50 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
                Check Status
              </button>
            </div>
          </div>
        )}
      </div>

      <MediaLibraryModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        currentUrl={state.settings.defaultOgImage}
        onSelect={(url) => patchSettings({ defaultOgImage: url })}
      />
    </div>
  );
}
