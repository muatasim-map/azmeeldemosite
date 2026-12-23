import { useMemo, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Search,
  X,
  Plus,
  RotateCcw,
  LayoutTemplate,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HomepageSection, ScreenId } from '../../types';
import { RECOMMENDED_HOMEPAGE_ORDER } from '../../data/seed';
import { StatusLabel } from '../../components/StatusText';
import { DraftPreviewModal } from '../../components/DraftPreviewModal';
import { SmartImage } from '../../components/SmartImage';
import { TargetParamPicker } from '../../components/cms/TargetParamPicker';

export function CmsHomepageManagerScreen() {
  const {
    state,
    hasUnpublishedChanges,
    pendingChangesCount,
    reorderHomepageSections,
    updateHomepageSection,
    publishAllChanges,
    discardDraftChanges,
    notify,
  } = useStore();

  const sortedSections = useMemo(
    () => [...state.homepageSections].sort((a, b) => a.order - b.order),
    [state.homepageSections]
  );

  const [selectedId, setSelectedId] = useState<string>(() => sortedSections[0]?.id || '');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pkgSearch, setPkgSearch] = useState('');

  const selected = sortedSections.find((s) => s.id === selectedId) || sortedSections[0];

  const moveSection = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= sortedSections.length) return;
    const copy = [...sortedSections];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    reorderHomepageSections(copy);
    notify(`Moved "${moved.title}" to position ${nextIdx + 1}.`, 'info');
  };

  const applyRecommendedOrder = () => {
    const rank = new Map(RECOMMENDED_HOMEPAGE_ORDER.map((k, i) => [k, i]));
    const reordered = [...state.homepageSections]
      .sort((a, b) => (rank.get(a.key) ?? 99) - (rank.get(b.key) ?? 99))
      .map((s) => ({
        ...s,
        maxItems: s.key === 'services' && s.maxItems < 7 ? 7 : s.maxItems,
        status: 'Unpublished Changes' as const,
      }));
    reorderHomepageSections(reordered);
    notify('Recommended commercial layout applied to draft. Click Publish to update the live site.', 'info');
  };

  const isAlreadyRecommended = sortedSections.every(
    (s, i) => RECOMMENDED_HOMEPAGE_ORDER[i] === s.key
  );

  const toggleVisibility = (section: HomepageSection) => {
    updateHomepageSection({
      ...section,
      visible: !section.visible,
      status: 'Unpublished Changes',
    });
  };

  const patchSelected = (patch: Partial<HomepageSection>) => {
    if (!selected) return;
    updateHomepageSection({
      ...selected,
      ...patch,
      status: 'Unpublished Changes',
    });
  };

  const warnings = useMemo(() => {
    const list: string[] = [];
    const hero = sortedSections.find((s) => s.key === 'hero');
    if (hero && !hero.visible) {
      list.push('Hero Carousel section is hidden — visitors will land directly on the next visible block.');
    }
    const enabledCamps = state.campaigns.filter((c) => c.enabled && c.status !== 'Draft');
    if (enabledCamps.length === 0) {
      list.push('No enabled published hero campaigns exist — the homepage hero may appear empty.');
    }
    const missingImg = state.packages.filter((p) => p.status === 'Published' && !p.coverImage);
    if (missingImg.length > 0) {
      list.push(`${missingImg.length} published package(s) are missing a cover image.`);
    }
    return list;
  }, [sortedSections, state.campaigns, state.packages]);

  const nonCruisePackages = useMemo(
    () => state.packages.filter((p) => !p.isCruise && p.status !== 'Archived'),
    [state.packages]
  );

  const selectedFeaturedIds = selected?.featuredPackageIds || [];
  const filteredPickerPackages = useMemo(() => {
    const q = pkgSearch.trim().toLowerCase();
    return nonCruisePackages.filter(
      (p) =>
        !selectedFeaturedIds.includes(p.id) &&
        (!q || p.title.toLowerCase().includes(q) || p.destination.toLowerCase().includes(q))
    );
  }, [nonCruisePackages, pkgSearch, selectedFeaturedIds]);

  const addFeaturedPackage = (id: string) => {
    if (!selected) return;
    patchSelected({ featuredPackageIds: [...selectedFeaturedIds, id] });
  };

  const removeFeaturedPackage = (id: string) => {
    if (!selected) return;
    patchSelected({ featuredPackageIds: selectedFeaturedIds.filter((pid) => pid !== id) });
  };

  const moveFeaturedPackage = (index: number, delta: number) => {
    if (!selected) return;
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= selectedFeaturedIds.length) return;
    const copy = [...selectedFeaturedIds];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    patchSelected({ featuredPackageIds: copy });
  };

  return (
    <div className="lg:h-screen lg:overflow-hidden flex flex-col bg-[#F4F6FA]">
      {/* Top Bar */}
      <header className="shrink-0 bg-white border-b border-[#CBD5E1] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-[#0E2247]">Visual Homepage Manager</h1>
          <p className="text-xs text-[#475569]">
            Reorder, toggle, and configure all {sortedSections.length} sections of the commercial homepage.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isAlreadyRecommended && (
            <button
              onClick={applyRecommendedOrder}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#0E2247] bg-white border border-[#CBD5E1] hover:border-[#1A438B] hover:text-[#1A438B] cursor-pointer"
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              Apply Recommended Order
            </button>
          )}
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview Draft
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

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:overflow-hidden">
        {/* Left: Ordered Section List */}
        <aside className="lg:col-span-5 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-[#CBD5E1] bg-white flex flex-col lg:overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between text-xs font-bold text-[#334155]">
            <span>Homepage Structure</span>
            <span className="font-mono tabular-nums text-[#64748B]">
              {sortedSections.filter((s) => s.visible).length}/{sortedSections.length} visible
            </span>
          </div>

          {warnings.length > 0 && (
            <div className="px-4 py-2.5 bg-[#FFF4EB] border-b border-[#F58A27]/30 space-y-1">
              {warnings.map((w) => (
                <div key={w} className="flex items-start gap-2 text-[11px] text-[#9A3412]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B45309]" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex-1 lg:overflow-y-auto divide-y divide-[#E2E8F0]">
            {sortedSections.map((sec, idx) => {
              const active = sec.id === selected?.id;
              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedId(sec.id)}
                  className={`px-4 py-3 flex items-center gap-2.5 cursor-pointer transition-colors ${
                    active ? 'bg-[#EBF1FA] border-l-4 border-l-[#1A438B]' : 'hover:bg-[#F8FAFC] border-l-4 border-l-transparent'
                  }`}
                >
                  <span className="w-6 text-center text-[11px] font-mono font-bold text-[#64748B] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-semibold truncate ${sec.visible ? 'text-[#0F172A]' : 'text-[#94A3B8] line-through'}`}>
                      {sec.title}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-mono uppercase text-[#64748B]">{sec.key}</span>
                      <StatusLabel status={sec.visible ? sec.status : 'Hidden'} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-white disabled:opacity-30 text-[#475569] cursor-pointer"
                      aria-label={`Move ${sec.title} up`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === sortedSections.length - 1}
                      className="p-1 rounded hover:bg-white disabled:opacity-30 text-[#475569] cursor-pointer"
                      aria-label={`Move ${sec.title} down`}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleVisibility(sec)}
                      className={`p-1 rounded cursor-pointer ${
                        sec.visible ? 'text-[#15803D] hover:bg-white' : 'text-[#94A3B8] hover:bg-white'
                      }`}
                      aria-label={sec.visible ? `Hide ${sec.title}` : `Show ${sec.title}`}
                    >
                      {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right: Selected Section Inspector */}
        <section className="lg:col-span-7 xl:col-span-8 lg:overflow-y-auto p-4 sm:p-6">
          {selected ? (
            <div className="max-w-3xl space-y-6">
              <div className="bg-white rounded-xl border border-[#CBD5E1] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#64748B]">
                      Section #{selected.order} · {selected.key}
                    </div>
                    <h2 className="text-lg font-bold text-[#0E2247]">{selected.title}</h2>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#334155] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.visible}
                      onChange={() => toggleVisibility(selected)}
                      className="rounded accent-[#1A438B] w-4 h-4"
                    />
                    Visible on Homepage
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#334155] mb-1">Section Heading</label>
                    <input
                      type="text"
                      value={selected.title}
                      onChange={(e) => patchSelected({ title: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#334155] mb-1">Section Subtitle</label>
                    <textarea
                      rows={2}
                      value={selected.subtitle}
                      onChange={(e) => patchSelected({ subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Max Displayed Items</label>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={selected.maxItems}
                      onChange={(e) => patchSelected({ maxItems: Math.max(1, Number(e.target.value) || 1) })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">View-All Link Label</label>
                    <input
                      type="text"
                      value={selected.viewAllLabel || ''}
                      onChange={(e) => patchSelected({ viewAllLabel: e.target.value })}
                      placeholder="e.g. View All Packages"
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">View-All Target Screen</label>
                    <select
                      value={selected.viewAllScreen || 'packages'}
                      onChange={(e) => patchSelected({ viewAllScreen: e.target.value as ScreenId })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    >
                      <option value="packages">Holiday Packages Listing (A02)</option>
                      <option value="destinations">Destination Discovery (A07)</option>
                      <option value="customized">Customized Holidays (A05)</option>
                      <option value="service">Travel Service Page (A04)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Target Param (optional)</label>
                    <TargetParamPicker
                      targetScreen={selected.viewAllScreen || 'packages'}
                      value={selected.viewAllParam || ''}
                      onChange={(val) => patchSelected({ viewAllParam: val })}
                    />
                  </div>
                </div>
              </div>

              {/* Searchable Featured Package Picker for Popular Packages */}
              {selected.key === 'popular_packages' && (
                <div className="bg-white rounded-xl border border-[#CBD5E1] p-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#0E2247]">Featured Packages Order</h3>
                    <p className="text-xs text-[#64748B]">
                      Choose and reorder which holiday packages appear first in the homepage carousel rail.
                    </p>
                  </div>

                  {selectedFeaturedIds.length === 0 ? (
                    <div className="p-4 rounded-lg bg-[#F8FAFC] border border-dashed border-[#CBD5E1] text-xs text-[#64748B]">
                      No manual order set — the homepage will display featured published packages automatically.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedFeaturedIds.map((pid, idx) => {
                        const pkg = state.packages.find((p) => p.id === pid);
                        if (!pkg) return null;
                        return (
                          <div
                            key={pid}
                            className="flex items-center gap-3 p-2.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC]"
                          >
                            <span className="w-5 text-center text-xs font-mono font-bold text-[#64748B]">
                              {idx + 1}
                            </span>
                            <SmartImage
                              src={pkg.coverImage}
                              alt={pkg.title}
                              className="w-12 h-9 rounded object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-bold text-[#0F172A] truncate">{pkg.title}</div>
                              <div className="text-[11px] text-[#64748B] truncate">
                                {pkg.destination} · {pkg.days}D/{pkg.nights}N · {pkg.status}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => moveFeaturedPackage(idx, -1)}
                                disabled={idx === 0}
                                className="p-1 rounded hover:bg-white disabled:opacity-30 cursor-pointer"
                                aria-label="Move up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => moveFeaturedPackage(idx, 1)}
                                disabled={idx === selectedFeaturedIds.length - 1}
                                className="p-1 rounded hover:bg-white disabled:opacity-30 cursor-pointer"
                                aria-label="Move down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => removeFeaturedPackage(pid)}
                                className="p-1 rounded hover:bg-[#FEE2E2] text-[#B91C1C] cursor-pointer"
                                aria-label="Remove featured package"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#E2E8F0] space-y-2.5">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={pkgSearch}
                        onChange={(e) => setPkgSearch(e.target.value)}
                        placeholder="Search packages to add to carousel..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto">
                      {filteredPickerPackages.map((pkg) => (
                        <button
                          key={pkg.id}
                          onClick={() => addFeaturedPackage(pkg.id)}
                          className="flex items-center gap-2.5 p-2 rounded-lg border border-[#E2E8F0] hover:border-[#1A438B] hover:bg-[#EBF1FA]/40 text-left cursor-pointer"
                        >
                          <SmartImage
                            src={pkg.coverImage}
                            alt={pkg.title}
                            className="w-10 h-8 rounded object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-semibold text-[#0F172A] truncate">{pkg.title}</div>
                            <div className="text-[10px] text-[#64748B] truncate">{pkg.destination}</div>
                          </div>
                          <Plus className="w-3.5 h-3.5 text-[#1A438B] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>

      {/* Isolated Draft Preview Modal */}
      <DraftPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Homepage Structure (Draft)"
      >
        <div className="p-4 sm:p-6 space-y-3 bg-[#F4F6FA]">
          {sortedSections.map((sec, idx) => (
            <div
              key={sec.id}
              className={`rounded-xl border p-4 transition-opacity ${
                sec.visible
                  ? 'bg-white border-[#CBD5E1]'
                  : 'bg-[#E2E8F0]/50 border-dashed border-[#94A3B8] opacity-55'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-[#64748B]">
                    Section {String(idx + 1).padStart(2, '0')} · {sec.key}
                  </span>
                  <h3 className="text-base font-extrabold text-[#0E2247]">{sec.title}</h3>
                  <p className="text-xs text-[#475569] mt-0.5">{sec.subtitle}</p>
                </div>
                <div className="text-right shrink-0">
                  <StatusLabel status={sec.visible ? sec.status : 'Hidden'} />
                  <div className="text-[11px] font-mono text-[#64748B] mt-1">max {sec.maxItems} items</div>
                </div>
              </div>
              {sec.key === 'popular_packages' && selectedFeaturedIds.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#E2E8F0] grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {selectedFeaturedIds.slice(0, sec.maxItems).map((pid) => {
                    const p = state.packages.find((x) => x.id === pid);
                    if (!p) return null;
                    return (
                      <div key={pid} className="rounded-lg border border-[#E2E8F0] overflow-hidden bg-[#F8FAFC]">
                        <SmartImage src={p.coverImage} alt={p.title} className="w-full h-16 object-cover" />
                        <div className="p-1.5 text-[11px] font-semibold text-[#0F172A] truncate">{p.title}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </DraftPreviewModal>
    </div>
  );
}
