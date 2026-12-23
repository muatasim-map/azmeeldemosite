import { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  CheckCircle2,
  Image as ImageIcon,
  Type,
  LayoutTemplate,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HeroCampaign, ScreenId } from '../../types';
import { StatusLabel } from '../../components/StatusText';
import { SmartImage } from '../../components/SmartImage';
import { MediaLibraryModal } from '../../components/MediaLibraryModal';
import { DraftPreviewModal } from '../../components/DraftPreviewModal';
import { TargetParamPicker } from '../../components/cms/TargetParamPicker';

const TONE_OVERLAY: Record<HeroCampaign['overlayTone'], string> = {
  navy: 'bg-gradient-to-r from-[#0E2247]/90 via-[#0E2247]/55 to-transparent',
  charcoal: 'bg-gradient-to-r from-[#0F172A]/88 via-[#0F172A]/50 to-transparent',
  teal: 'bg-gradient-to-r from-[#0E7490]/88 via-[#0E2247]/55 to-transparent',
};

export function CmsHeroManagerScreen() {
  const {
    state,
    hasUnpublishedChanges,
    pendingChangesCount,
    updateCampaign,
    createCampaign,
    deleteCampaign,
    publishAllChanges,
    discardDraftChanges,
    notify,
  } = useStore();

  const [filter, setFilter] = useState<'all' | 'enabled' | 'draft'>('all');
  const [selectedId, setSelectedId] = useState<string>(() => state.campaigns[0]?.id || '');
  const [mediaOpen, setMediaOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const sortedCampaigns = useMemo(
    () => [...state.campaigns].sort((a, b) => a.priority - b.priority),
    [state.campaigns]
  );

  const filteredCampaigns = useMemo(() => {
    if (filter === 'enabled') return sortedCampaigns.filter((c) => c.enabled);
    if (filter === 'draft') return sortedCampaigns.filter((c) => c.status !== 'Published');
    return sortedCampaigns;
  }, [sortedCampaigns, filter]);

  const selected = state.campaigns.find((c) => c.id === selectedId) || filteredCampaigns[0] || state.campaigns[0];

  const patchSelected = (patch: Partial<HeroCampaign>) => {
    if (!selected) return;
    updateCampaign({
      ...selected,
      ...patch,
      status: selected.status === 'Draft' ? 'Draft' : 'Unpublished Changes',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleCreate = () => {
    const camp: HeroCampaign = {
      id: `camp-${Date.now()}`,
      name: 'New Seasonal Banner',
      mode: 'editable',
      headline: 'Discover Your Next Escape',
      subtitle: 'Curated international holidays arranged by Azmeel Travels specialists.',
      ctaLabel: 'Explore Packages',
      ctaTarget: 'packages',
      secondaryCtaLabel: 'Plan Custom Trip',
      image: state.media[0]?.url || '',
      artworkAlt: 'Seasonal travel banner artwork',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '2026-12-31',
      status: 'Draft',
      enabled: false,
      priority: state.campaigns.length + 1,
      overlayTone: 'navy',
      badgeText: 'Featured',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    createCampaign(camp);
    setSelectedId(camp.id);
    setFilter('all');
    notify('New draft hero banner created.', 'info');
  };

  const handleDelete = () => {
    if (!selected) return;
    if (state.campaigns.length <= 1) {
      notify('At least one hero banner must remain.', 'warning');
      setConfirmDelete(false);
      return;
    }
    deleteCampaign(selected.id);
    setConfirmDelete(false);
    const next = state.campaigns.find((c) => c.id !== selected.id);
    if (next) setSelectedId(next.id);
    notify('Hero banner removed from draft.', 'info');
  };

  const renderSlidePreview = (camp: HeroCampaign, compact = false) => {
    const isArtwork = camp.mode === 'artwork';
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl bg-[#0E2247] ${
          compact ? 'h-52 sm:h-64' : 'h-[360px] sm:h-[440px]'
        }`}
      >
        <SmartImage
          src={camp.image}
          alt={isArtwork ? camp.artworkAlt || camp.name : camp.headline}
          className="w-full h-full object-cover"
        />
        {!isArtwork && (
          <>
            <div className={`absolute inset-0 ${TONE_OVERLAY[camp.overlayTone]}`} />
            <div className={`absolute inset-0 flex flex-col justify-center ${compact ? 'p-5 sm:p-8' : 'p-8 sm:p-12'} max-w-2xl`}>
              {camp.badgeText && (
                <span className="inline-block w-fit px-2.5 py-1 rounded-full bg-[#F58A27] text-white text-[10px] font-bold uppercase tracking-wider mb-2.5">
                  {camp.badgeText}
                </span>
              )}
              <h3 className={`font-extrabold text-white leading-tight ${compact ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'}`}>
                {camp.headline || 'Banner Headline'}
              </h3>
              <p className={`text-white/85 mt-2 leading-relaxed ${compact ? 'text-xs line-clamp-2' : 'text-sm sm:text-base'}`}>
                {camp.subtitle || 'Banner subtitle'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <span className="px-4 py-2 rounded-lg bg-[#F58A27] text-white text-xs font-bold">
                  {camp.ctaLabel || 'Explore'}
                </span>
                {camp.secondaryCtaLabel && (
                  <span className="px-4 py-2 rounded-lg bg-white/15 border border-white/30 text-white text-xs font-semibold">
                    {camp.secondaryCtaLabel}
                  </span>
                )}
              </div>
            </div>
          </>
        )}
        {isArtwork && (
          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/60 text-white text-[10px] font-semibold">
            Full Artwork Mode · Clickable link → {camp.ctaTarget}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="lg:h-screen lg:overflow-hidden flex flex-col bg-[#F4F6FA]">
      <header className="shrink-0 bg-white border-b border-[#CBD5E1] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-[#0E2247]">Hero & Seasonal Campaign Manager</h1>
          <p className="text-xs text-[#475569]">
            Manage carousel slides in either editable live-text overlay mode or full-bleed pre-designed artwork mode.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasUnpublishedChanges && (
            <button
              onClick={discardDraftChanges}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#475569] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Discard
            </button>
          )}
          <button
            onClick={() => setPreviewOpen(true)}
            disabled={!selected}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview Slide
          </button>
          <button
            onClick={handleCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Banner
          </button>
          <button
            onClick={publishAllChanges}
            disabled={!hasUnpublishedChanges}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#F58A27] hover:bg-[#E07616] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Publish{pendingChangesCount > 0 ? ` (${pendingChangesCount})` : ''}
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:overflow-hidden">
        {/* Left Campaign List */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#CBD5E1] bg-white flex flex-col lg:overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center gap-1 bg-[#F8FAFC]">
            {(['all', 'enabled', 'draft'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                  filter === tab ? 'bg-white text-[#1A438B] shadow-xs' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex-1 lg:overflow-y-auto divide-y divide-[#E2E8F0]">
            {filteredCampaigns.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B]">No banners match this filter.</div>
            ) : (
              filteredCampaigns.map((camp) => {
                const active = camp.id === selected?.id;
                return (
                  <button
                    key={camp.id}
                    onClick={() => {
                      setSelectedId(camp.id);
                      setConfirmDelete(false);
                    }}
                    className={`w-full p-3.5 flex items-start gap-3 text-left cursor-pointer transition-colors ${
                      active ? 'bg-[#EBF1FA] border-l-4 border-l-[#1A438B]' : 'hover:bg-[#F8FAFC] border-l-4 border-l-transparent'
                    }`}
                  >
                    <SmartImage
                      src={camp.image}
                      alt={camp.name}
                      className="w-16 h-12 rounded-lg object-cover shrink-0 bg-[#E2E8F0]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0F172A] truncate">{camp.name}</span>
                        <span className="text-[10px] font-mono text-[#64748B] shrink-0">#{camp.priority}</span>
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">
                        {camp.mode === 'artwork' ? 'Full Artwork Banner' : 'Editable Text Slide'}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <StatusLabel status={camp.enabled ? camp.status : 'Disabled'} />
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Editor */}
        <section className="lg:col-span-8 lg:overflow-y-auto p-4 sm:p-6">
          {selected ? (
            <div className="max-w-4xl space-y-5">
              {selected.status === 'Unpublished Changes' && (
                <div className="px-4 py-2.5 rounded-lg bg-[#FFF4EB] border border-[#F58A27]/35 flex items-center gap-2 text-xs text-[#9A3412]">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#B45309]" />
                  This slide has unpublished draft edits. Visitors see the last published version until you click Publish.
                </div>
              )}

              {/* Live Slide Preview */}
              {renderSlidePreview(selected, true)}

              {/* Mode Switcher */}
              <div className="bg-white rounded-xl border border-[#CBD5E1] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                  <h2 className="text-sm font-bold text-[#0E2247]">Banner Mode & Controls</h2>
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#334155] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selected.enabled}
                        onChange={(e) => patchSelected({ enabled: e.target.checked })}
                        className="rounded accent-[#1A438B] w-4 h-4"
                      />
                      Enabled in Carousel
                    </label>
                    {!confirmDelete ? (
                      <button
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 text-xs">
                        <button
                          onClick={handleDelete}
                          className="px-2 py-1 rounded bg-[#B91C1C] text-white font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmDelete(false)}
                          className="px-2 py-1 rounded border border-[#CBD5E1] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => patchSelected({ mode: 'editable' })}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      (selected.mode || 'editable') === 'editable'
                        ? 'border-[#1A438B] bg-[#EBF1FA] ring-1 ring-[#1A438B]'
                        : 'border-[#CBD5E1] hover:border-[#1A438B]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0E2247]">
                      <Type className="w-4 h-4 text-[#1A438B]" />
                      Editable Live Text Overlay
                    </div>
                    <p className="text-[11px] text-[#475569] mt-1">
                      Clean photograph with live headline, subtitle, tone overlay, and CTA buttons.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => patchSelected({ mode: 'artwork' })}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      selected.mode === 'artwork'
                        ? 'border-[#1A438B] bg-[#EBF1FA] ring-1 ring-[#1A438B]'
                        : 'border-[#CBD5E1] hover:border-[#1A438B]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0E2247]">
                      <LayoutTemplate className="w-4 h-4 text-[#0E7490]" />
                      Full Pre-Designed Artwork Banner
                    </div>
                    <p className="text-[11px] text-[#475569] mt-1">
                      Displays your designed campaign graphic edge-to-edge with no overlaid text.
                    </p>
                  </button>
                </div>

                {/* Common Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Campaign Internal Name</label>
                    <input
                      type="text"
                      value={selected.name}
                      onChange={(e) => patchSelected({ name: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Display Priority (1 = first)</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={selected.priority}
                      onChange={(e) => patchSelected({ priority: Math.max(1, Number(e.target.value) || 1) })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Start Date</label>
                    <input
                      type="date"
                      value={selected.startDate}
                      onChange={(e) => patchSelected({ startDate: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">End Date</label>
                    <input
                      type="date"
                      value={selected.endDate}
                      onChange={(e) => patchSelected({ endDate: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#334155] mb-1">Banner Image</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={selected.image}
                        onChange={(e) => patchSelected({ image: e.target.value })}
                        className="flex-1 px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        onClick={() => setMediaOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] cursor-pointer shrink-0"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        Choose / Upload
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mode-Specific Fields */}
                {selected.mode === 'artwork' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#334155] mb-1">Accessible Artwork Alt Text</label>
                      <input
                        type="text"
                        value={selected.artworkAlt || ''}
                        onChange={(e) => patchSelected({ artworkAlt: e.target.value })}
                        placeholder="Describe the text/promotion inside the artwork banner"
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1">Click-Through Target</label>
                      <select
                        value={selected.ctaTarget}
                        onChange={(e) => patchSelected({ ctaTarget: e.target.value as ScreenId })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      >
                        <option value="packages">Holiday Packages Listing</option>
                        <option value="package-detail">Specific Package</option>
                        <option value="destination">Destination Details</option>
                        <option value="destinations">Destination Discovery</option>
                        <option value="customized">Customized Holidays</option>
                        <option value="service">Travel Service Page</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1">Target Slug / Param</label>
                      <TargetParamPicker
                        targetScreen={selected.ctaTarget}
                        value={selected.ctaParam || ''}
                        onChange={(val) => patchSelected({ ctaParam: val })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#334155] mb-1">Headline</label>
                      <input
                        type="text"
                        value={selected.headline}
                        onChange={(e) => patchSelected({ headline: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#334155] mb-1">Subtitle</label>
                      <textarea
                        rows={2}
                        value={selected.subtitle}
                        onChange={(e) => patchSelected({ subtitle: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1">Badge Text (optional)</label>
                      <input
                        type="text"
                        value={selected.badgeText || ''}
                        onChange={(e) => patchSelected({ badgeText: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1">Overlay Tone</label>
                      <select
                        value={selected.overlayTone}
                        onChange={(e) => patchSelected({ overlayTone: e.target.value as HeroCampaign['overlayTone'] })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      >
                        <option value="navy">Azmeel Navy</option>
                        <option value="charcoal">Deep Charcoal</option>
                        <option value="teal">Coastal Teal</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1">Primary Button Label</label>
                      <input
                        type="text"
                        value={selected.ctaLabel}
                        onChange={(e) => patchSelected({ ctaLabel: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1">Secondary Button Label</label>
                      <input
                        type="text"
                        value={selected.secondaryCtaLabel || ''}
                        onChange={(e) => patchSelected({ secondaryCtaLabel: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1">Primary CTA Target</label>
                      <select
                        value={selected.ctaTarget}
                        onChange={(e) => patchSelected({ ctaTarget: e.target.value as ScreenId })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      >
                        <option value="packages">Holiday Packages Listing</option>
                        <option value="package-detail">Specific Package</option>
                        <option value="destination">Destination Details</option>
                        <option value="destinations">Destination Discovery</option>
                        <option value="customized">Customized Holidays</option>
                        <option value="service">Travel Service Page</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#334155] mb-1">Target Slug / Param</label>
                      <TargetParamPicker
                        targetScreen={selected.ctaTarget}
                        value={selected.ctaParam || ''}
                        onChange={(val) => patchSelected({ ctaParam: val })}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-10 text-center text-sm text-[#64748B]">Select a banner or create a new one.</div>
          )}
        </section>
      </div>

      <MediaLibraryModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        currentUrl={selected?.image}
        onSelect={(url, alt) => {
          patchSelected({
            image: url,
            artworkAlt: selected?.artworkAlt || alt,
          });
        }}
      />

      <DraftPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={selected ? `Hero Slide: ${selected.name}` : 'Hero Slide'}
      >
        {selected && <div className="p-4">{renderSlidePreview(selected, false)}</div>}
      </DraftPreviewModal>
    </div>
  );
}
