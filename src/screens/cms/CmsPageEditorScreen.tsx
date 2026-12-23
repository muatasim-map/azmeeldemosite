import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  CheckCircle2,
  Plus,
  Trash2,
  Image as ImageIcon,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TravelServicePage } from '../../types';
import { StatusLabel } from '../../components/StatusText';
import { SmartImage } from '../../components/SmartImage';
import { MediaLibraryModal } from '../../components/MediaLibraryModal';
import { DraftPreviewModal } from '../../components/DraftPreviewModal';

const SECTIONS = [
  { id: 'overview', label: '1. Page Overview & Visibility' },
  { id: 'hero', label: '2. Hero Banner' },
  { id: 'intro', label: '3. Intro & Notice' },
  { id: 'categories', label: '4. Assistance Categories' },
  { id: 'offerings', label: '5. Offerings / Routes' },
  { id: 'checklist', label: '6. Document Checklist' },
  { id: 'process', label: '7. 3-Step Process' },
  { id: 'faqs', label: '8. FAQs' },
  { id: 'seo', label: '9. SEO & Readiness' },
] as const;

type PageSection = (typeof SECTIONS)[number]['id'];

export function CmsPageEditorScreen({ serviceId }: { serviceId?: string }) {
  const { state, navigate, setCmsModule, hasUnpublishedChanges, updateService, publishAllChanges, notify } =
    useStore();

  const service = state.services.find((s) => s.id === serviceId);
  const [activeSec, setActiveSec] = useState<PageSection>('overview');
  const [mediaTarget, setMediaTarget] = useState<'hero' | { type: 'offering'; idx: number } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    setActiveSec('overview');
  }, [serviceId]);

  if (!service) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-6">
        <div className="bg-white rounded-xl border border-[#CBD5E1] p-8 max-w-md text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-[#B45309] mx-auto" />
          <h1 className="text-lg font-extrabold text-[#0E2247]">Service Page Not Found</h1>
          <p className="text-sm text-[#64748B]">Select a travel service from the Services manager to edit its content.</p>
          <button
            onClick={() => {
              setCmsModule('services');
              navigate('cms-content', 'services');
            }}
            className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] cursor-pointer"
          >
            Back to Travel Services
          </button>
        </div>
      </div>
    );
  }

  const patch = (partial: Partial<TravelServicePage>) => {
    updateService({
      ...service,
      ...partial,
      status: service.status === 'Draft' ? 'Draft' : 'Unpublished Changes',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const readiness = [
    { label: 'Hero banner image set', ok: Boolean(service.heroImage) },
    { label: 'Service introduction completed', ok: service.introBody.length > 20 },
    { label: 'At least 2 assistance categories', ok: service.categories.length >= 2 },
    { label: 'Document checklist populated', ok: service.checklistItems.length > 0 },
    { label: 'FAQs added (2+)', ok: service.faqs.length >= 2 },
    { label: 'SEO title & description set', ok: Boolean(service.seoTitle && service.seoDescription) },
  ];

  return (
    <div className="lg:h-screen lg:overflow-hidden flex flex-col bg-[#F4F6FA]">
      <header className="shrink-0 bg-white border-b border-[#CBD5E1] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              setCmsModule('services');
              navigate('cms-content', 'services');
            }}
            className="p-2 rounded-lg hover:bg-[#F1F5F9] text-[#475569] cursor-pointer shrink-0"
            aria-label="Back to services"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-extrabold text-[#0E2247] truncate">{service.name}</h1>
              <StatusLabel status={service.status} />
            </div>
            <div className="text-[11px] text-[#64748B]">Universal Travel Service Page Editor · #/service/{service.slug}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={service.id}
            onChange={(e) => navigate('cms-page-editor', e.target.value)}
            className="px-2.5 py-2 rounded-lg text-xs font-semibold bg-[#F8FAFC] border border-[#CBD5E1]"
            aria-label="Switch service page"
          >
            {state.services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview Draft
          </button>
          <button
            onClick={publishAllChanges}
            disabled={!hasUnpublishedChanges}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#F58A27] hover:bg-[#E07616] disabled:opacity-45 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Publish Changes
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:overflow-hidden">
        <aside className="lg:col-span-3 xl:col-span-2 bg-white border-b lg:border-b-0 lg:border-r border-[#CBD5E1] lg:overflow-y-auto p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => setActiveSec(sec.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold text-left whitespace-nowrap cursor-pointer ${
                activeSec === sec.id ? 'bg-[#EBF1FA] text-[#1A438B]' : 'text-[#475569] hover:bg-[#F8FAFC]'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </aside>

        <section className="lg:col-span-9 xl:col-span-10 lg:overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl bg-white rounded-xl border border-[#CBD5E1] p-5 sm:p-6 space-y-5">
            {activeSec === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Service Name</label>
                    <input
                      type="text"
                      value={service.name}
                      onChange={(e) => patch({ name: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Header Nav Label</label>
                    <input
                      type="text"
                      value={service.navLabel}
                      onChange={(e) => patch({ navLabel: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={service.pageActive}
                      onChange={(e) => patch({ pageActive: e.target.checked })}
                      className="accent-[#1A438B] mt-0.5"
                    />
                    <div>
                      <div className="text-xs font-bold text-[#0E2247]">Dedicated Page Active</div>
                      <div className="text-[11px] text-[#64748B]">Shows paused screen when disabled.</div>
                    </div>
                  </label>
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={service.showInHeader}
                      onChange={(e) => patch({ showInHeader: e.target.checked })}
                      className="accent-[#1A438B] mt-0.5"
                    />
                    <div>
                      <div className="text-xs font-bold text-[#0E2247]">Show in Header Nav</div>
                      <div className="text-[11px] text-[#64748B]">Lists service in public menu.</div>
                    </div>
                  </label>
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={service.showOnHomepage}
                      onChange={(e) => patch({ showOnHomepage: e.target.checked })}
                      className="accent-[#1A438B] mt-0.5"
                    />
                    <div>
                      <div className="text-xs font-bold text-[#0E2247]">Show on Homepage</div>
                      <div className="text-[11px] text-[#64748B]">Displays in A01 shortcut bar.</div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {activeSec === 'hero' && (
              <div className="space-y-4">
                <div className="relative h-44 rounded-xl overflow-hidden bg-[#0E2247]">
                  <SmartImage src={service.heroImage} alt={service.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0E2247]/85 to-transparent flex items-center p-6">
                    <div className="max-w-lg text-white">
                      <h2 className="text-xl font-extrabold">{service.heroHeadline}</h2>
                      <p className="text-xs text-white/80 mt-1">{service.heroSubtitle}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Hero Image</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={service.heroImage}
                      onChange={(e) => patch({ heroImage: e.target.value })}
                      className="flex-1 px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                    <button
                      onClick={() => setMediaTarget('hero')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      Choose
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Hero Headline</label>
                  <input
                    type="text"
                    value={service.heroHeadline}
                    onChange={(e) => patch({ heroHeadline: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Hero Subtitle</label>
                  <textarea
                    rows={2}
                    value={service.heroSubtitle}
                    onChange={(e) => patch({ heroSubtitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
              </div>
            )}

            {activeSec === 'intro' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Introduction Heading</label>
                  <input
                    type="text"
                    value={service.introHeading}
                    onChange={(e) => patch({ introHeading: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Introduction Body</label>
                  <textarea
                    rows={4}
                    value={service.introBody}
                    onChange={(e) => patch({ introBody: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Editorial / Advisory Notice (optional)</label>
                  <textarea
                    rows={2}
                    value={service.editorialNotice || ''}
                    onChange={(e) => patch({ editorialNotice: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
              </div>
            )}

            {activeSec === 'categories' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0E2247]">Assistance Categories</h2>
                  <button
                    onClick={() =>
                      patch({
                        categories: [
                          ...service.categories,
                          {
                            id: `cat-${Date.now()}`,
                            title: 'New Category',
                            description: 'Describe what this service desk handles.',
                            icon: 'briefcase',
                            highlights: ['Advisor-assisted'],
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Category
                  </button>
                </div>
                {service.categories.map((cat, idx) => (
                  <div key={cat.id} className="p-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-2.5">
                    <div className="flex flex-wrap sm:flex-nowrap gap-2">
                      <select
                        value={cat.icon}
                        onChange={(e) => {
                          const next = [...service.categories];
                          next[idx] = { ...cat, icon: e.target.value as TravelServicePage['categories'][number]['icon'] };
                          patch({ categories: next });
                        }}
                        className="px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                        aria-label="Category icon"
                      >
                        {(['plane', 'globe', 'briefcase', 'users', 'building', 'shield', 'file', 'ship', 'car', 'compass'] as const).map(
                          (iconName) => (
                            <option key={iconName} value={iconName}>
                              {iconName}
                            </option>
                          )
                        )}
                      </select>
                      <input
                        type="text"
                        value={cat.title}
                        onChange={(e) => {
                          const next = [...service.categories];
                          next[idx] = { ...cat, title: e.target.value };
                          patch({ categories: next });
                        }}
                        className="flex-1 min-w-[160px] px-3 py-1.5 text-sm font-bold bg-white border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        onClick={() => patch({ categories: service.categories.filter((c) => c.id !== cat.id) })}
                        className="p-2 text-[#B91C1C] cursor-pointer"
                        aria-label="Remove category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={cat.description}
                      onChange={(e) => {
                        const next = [...service.categories];
                        next[idx] = { ...cat, description: e.target.value };
                        patch({ categories: next });
                      }}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                    />
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#475569]">Highlights</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...service.categories];
                            next[idx] = { ...cat, highlights: [...(cat.highlights || []), ''] };
                            patch({ categories: next });
                          }}
                          className="text-[11px] font-bold text-[#1A438B] hover:underline cursor-pointer"
                        >
                          + Add Highlight
                        </button>
                      </div>
                      {(cat.highlights || []).map((hl, hIdx) => (
                        <div key={hIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={hl}
                            onChange={(e) => {
                              const next = [...service.categories];
                              const nextHl = [...(cat.highlights || [])];
                              nextHl[hIdx] = e.target.value;
                              next[idx] = { ...cat, highlights: nextHl };
                              patch({ categories: next });
                            }}
                            placeholder="Short highlight"
                            className="flex-1 px-2.5 py-1 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...service.categories];
                              next[idx] = { ...cat, highlights: cat.highlights.filter((_, i) => i !== hIdx) };
                              patch({ categories: next });
                            }}
                            className="p-1 text-[#B91C1C] cursor-pointer"
                            aria-label="Remove highlight"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeSec === 'offerings' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="flex-1 min-w-[220px]">
                    <label className="block text-xs font-bold text-[#334155] mb-1">Offerings Section Heading</label>
                    <input
                      type="text"
                      value={service.offeringsHeading}
                      onChange={(e) => patch({ offeringsHeading: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <button
                    onClick={() =>
                      patch({
                        offerings: [
                          ...service.offerings,
                          {
                            id: `off-${Date.now()}`,
                            title: 'New Offering / Route',
                            meta: 'Advisor-quoted',
                            priceHint: 'Request a Quote',
                            detail: '',
                            image: service.heroImage,
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Offering
                  </button>
                </div>
                {service.offerings.map((off, idx) => (
                  <div key={off.id} className="p-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={off.title}
                        onChange={(e) => {
                          const next = [...service.offerings];
                          next[idx] = { ...off, title: e.target.value };
                          patch({ offerings: next });
                        }}
                        placeholder="Offering title"
                        className="flex-1 px-3 py-1.5 text-xs font-bold bg-white border border-[#CBD5E1] rounded-lg"
                      />
                      <input
                        type="text"
                        value={off.priceHint}
                        onChange={(e) => {
                          const next = [...service.offerings];
                          next[idx] = { ...off, priceHint: e.target.value };
                          patch({ offerings: next });
                        }}
                        placeholder="Price hint"
                        className="w-40 px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        onClick={() => patch({ offerings: service.offerings.filter((o) => o.id !== off.id) })}
                        className="p-1.5 text-[#B91C1C] cursor-pointer"
                        aria-label="Remove offering"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={off.meta}
                        onChange={(e) => {
                          const next = [...service.offerings];
                          next[idx] = { ...off, meta: e.target.value };
                          patch({ offerings: next });
                        }}
                        placeholder="Meta (e.g. Direct / 4–5 days)"
                        className="px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                      />
                      <input
                        type="text"
                        value={off.detail}
                        onChange={(e) => {
                          const next = [...service.offerings];
                          next[idx] = { ...off, detail: e.target.value };
                          patch({ offerings: next });
                        }}
                        placeholder="Short detail"
                        className="px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {off.image && (
                        <SmartImage
                          src={off.image}
                          alt={off.title}
                          className="w-12 h-9 rounded object-cover border border-[#CBD5E1] shrink-0"
                        />
                      )}
                      <input
                        type="text"
                        value={off.image}
                        onChange={(e) => {
                          const next = [...service.offerings];
                          next[idx] = { ...off, image: e.target.value };
                          patch({ offerings: next });
                        }}
                        placeholder="Image URL"
                        className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setMediaTarget({ type: 'offering', idx })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#EBF1FA] text-[#1A438B] cursor-pointer shrink-0"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        Pick
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeSec === 'checklist' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0E2247]">Document Checklist</h2>
                  <button
                    onClick={() =>
                      patch({
                        checklistItems: [
                          ...service.checklistItems,
                          { id: `chk-${Date.now()}`, title: 'Required Document', category: 'General', required: true, note: '' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Item
                  </button>
                </div>
                {service.checklistItems.map((item, idx) => (
                  <div key={item.id} className="p-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] flex flex-col sm:flex-row gap-2 sm:items-center">
                    <input
                      type="text"
                      value={item.category}
                      onChange={(e) => {
                        const next = [...service.checklistItems];
                        next[idx] = { ...item, category: e.target.value };
                        patch({ checklistItems: next });
                      }}
                      placeholder="Category"
                      className="sm:w-32 px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...service.checklistItems];
                        next[idx] = { ...item, title: e.target.value };
                        patch({ checklistItems: next });
                      }}
                      placeholder="Document title"
                      className="flex-1 px-3 py-1.5 text-xs font-bold bg-white border border-[#CBD5E1] rounded-lg"
                    />
                    <input
                      type="text"
                      value={item.note}
                      onChange={(e) => {
                        const next = [...service.checklistItems];
                        next[idx] = { ...item, note: e.target.value };
                        patch({ checklistItems: next });
                      }}
                      placeholder="Short note"
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                    />
                    <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={item.required}
                        onChange={(e) => {
                          const next = [...service.checklistItems];
                          next[idx] = { ...item, required: e.target.checked };
                          patch({ checklistItems: next });
                        }}
                        className="accent-[#1A438B]"
                      />
                      Required
                    </label>
                    <button
                      onClick={() => patch({ checklistItems: service.checklistItems.filter((c) => c.id !== item.id) })}
                      className="p-1.5 text-[#B91C1C] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeSec === 'process' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0E2247]">Service Process Steps</h2>
                  <button
                    onClick={() =>
                      patch({
                        processSteps: [
                          ...service.processSteps,
                          {
                            step: String(service.processSteps.length + 1).padStart(2, '0'),
                            title: 'New Step',
                            description: 'Describe what happens in this step.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Step
                  </button>
                </div>
                {service.processSteps.map((st, idx) => (
                  <div key={`${st.step}-${idx}`} className="p-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
                    <div className="flex gap-2 items-center">
                      <span className="px-2 py-0.5 rounded bg-[#1A438B] text-white text-xs font-mono font-bold">
                        {st.step}
                      </span>
                      <input
                        type="text"
                        value={st.title}
                        onChange={(e) => {
                          const next = [...service.processSteps];
                          next[idx] = { ...st, title: e.target.value };
                          patch({ processSteps: next });
                        }}
                        className="flex-1 px-3 py-1.5 text-sm font-bold bg-white border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        onClick={() => {
                          const remaining = service.processSteps
                            .filter((_, i) => i !== idx)
                            .map((s, i) => ({ ...s, step: String(i + 1).padStart(2, '0') }));
                          patch({ processSteps: remaining });
                        }}
                        className="p-1.5 text-[#B91C1C] cursor-pointer"
                        aria-label="Remove step"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={st.description}
                      onChange={(e) => {
                        const next = [...service.processSteps];
                        next[idx] = { ...st, description: e.target.value };
                        patch({ processSteps: next });
                      }}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeSec === 'faqs' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0E2247]">Frequently Asked Questions</h2>
                  <button
                    onClick={() =>
                      patch({
                        faqs: [
                          ...service.faqs,
                          { id: `faq-${Date.now()}`, question: 'New question?', answer: 'Provide a clear advisor response.' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add FAQ
                  </button>
                </div>
                {service.faqs.map((faq, idx) => (
                  <div key={faq.id} className="p-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          const next = [...service.faqs];
                          next[idx] = { ...faq, question: e.target.value };
                          patch({ faqs: next });
                        }}
                        className="flex-1 px-3 py-1.5 text-sm font-bold bg-white border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        onClick={() => patch({ faqs: service.faqs.filter((f) => f.id !== faq.id) })}
                        className="p-2 text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...service.faqs];
                        next[idx] = { ...faq, answer: e.target.value };
                        patch({ faqs: next });
                      }}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeSec === 'seo' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">SEO Title</label>
                    <input
                      type="text"
                      value={service.seoTitle}
                      onChange={(e) => patch({ seoTitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">SEO Description</label>
                    <textarea
                      rows={3}
                      value={service.seoDescription}
                      onChange={(e) => patch({ seoDescription: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>
                <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Page Readiness</div>
                  {readiness.map((r) => (
                    <div key={r.label} className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className={`w-4 h-4 ${r.ok ? 'text-[#15803D]' : 'text-[#CBD5E1]'}`} />
                      <span className={r.ok ? 'text-[#0F172A]' : 'text-[#64748B]'}>{r.label}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      updateService({ ...service, status: 'Published', updatedAt: new Date().toISOString().slice(0, 10) });
                      notify('Marked Published in draft. Click "Publish Changes" to update the live site.', 'info');
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] cursor-pointer"
                  >
                    Mark Ready to Publish
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <MediaLibraryModal
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        currentUrl={
          mediaTarget === 'hero'
            ? service.heroImage
            : mediaTarget && typeof mediaTarget === 'object'
            ? service.offerings[mediaTarget.idx]?.image
            : undefined
        }
        onSelect={(url) => {
          if (mediaTarget === 'hero') {
            patch({ heroImage: url });
          } else if (mediaTarget && typeof mediaTarget === 'object') {
            const next = [...service.offerings];
            if (next[mediaTarget.idx]) next[mediaTarget.idx] = { ...next[mediaTarget.idx], image: url };
            patch({ offerings: next });
          }
          setMediaTarget(null);
        }}
      />

      <DraftPreviewModal open={previewOpen} onClose={() => setPreviewOpen(false)} title={service.name}>
        <div className="bg-white">
          <div className="relative h-56 bg-[#0E2247]">
            <SmartImage src={service.heroImage} alt={service.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0E2247]/90 to-[#0E2247]/30 p-6 flex flex-col justify-end">
              <span className="text-[11px] font-bold uppercase text-[#F58A27]">{service.navLabel}</span>
              <h2 className="text-2xl font-extrabold text-white mt-1">{service.heroHeadline}</h2>
              <p className="text-xs text-white/85 mt-1 max-w-xl">{service.heroSubtitle}</p>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#0E2247]">{service.introHeading}</h3>
            <p className="text-sm text-[#334155] leading-relaxed">{service.introBody}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {service.categories.map((cat) => (
                <div key={cat.id} className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="text-xs font-bold text-[#0E2247]">{cat.title}</div>
                  <p className="text-xs text-[#64748B] mt-1">{cat.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DraftPreviewModal>
    </div>
  );
}
