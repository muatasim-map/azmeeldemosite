import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  CheckCircle2,
  Plus,
  Trash2,
  Image as ImageIcon,
  AlertTriangle,
  Archive,
  RotateCcw,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HolidayPackage, ItineraryDay } from '../../types';
import { StatusLabel } from '../../components/StatusText';
import { SmartImage } from '../../components/SmartImage';
import { MediaLibraryModal } from '../../components/MediaLibraryModal';
import { DraftPreviewModal } from '../../components/DraftPreviewModal';

const SECTIONS = [
  { id: 'overview', label: '1. Overview' },
  { id: 'media', label: '2. Media & Gallery' },
  { id: 'pricing', label: '3. Pricing & Quote' },
  { id: 'highlights', label: '4. Highlights' },
  { id: 'itinerary', label: '5. Day-wise Itinerary' },
  { id: 'stay', label: '6. Stay & Transport' },
  { id: 'inclusions', label: '7. Inclusions / Exclusions' },
  { id: 'travel', label: '8. Travel Information' },
  { id: 'related', label: '9. Related Packages' },
  { id: 'seo', label: '10. SEO & Publish' },
] as const;

type EditorSection = (typeof SECTIONS)[number]['id'];

export function CmsPackageEditorScreen({ packageId }: { packageId?: string }) {
  const {
    state,
    navigate,
    setCmsModule,
    hasUnpublishedChanges,
    updatePackage,
    archivePackage,
    restorePackage,
    deletePackage,
    publishAllChanges,
    notify,
  } = useStore();

  const pkg = state.packages.find((p) => p.id === packageId);
  const [activeSec, setActiveSec] = useState<EditorSection>('overview');
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [mediaTarget, setMediaTarget] = useState<'cover' | 'gallery' | { type: 'day'; dayId: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Reset expanded day cleanly when switching between packages
  useEffect(() => {
    setExpandedDay(pkg?.itinerary[0]?.id || null);
    setActiveSec('overview');
  }, [packageId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!pkg) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-6">
        <div className="bg-white rounded-xl border border-[#CBD5E1] p-8 max-w-md text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-[#B45309] mx-auto" />
          <h1 className="text-lg font-extrabold text-[#0E2247]">Package Not Found</h1>
          <p className="text-sm text-[#64748B]">
            This package record does not exist in the current workspace or may have been removed.
          </p>
          <button
            onClick={() => {
              setCmsModule('packages');
              navigate('cms-content', 'packages');
            }}
            className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
          >
            Back to Packages Manager
          </button>
        </div>
      </div>
    );
  }

  const patch = (partial: Partial<HolidayPackage>) => {
    updatePackage({
      ...pkg,
      ...partial,
      status: pkg.status === 'Draft' ? 'Draft' : pkg.status === 'Archived' ? 'Archived' : 'Unpublished Changes',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const updateDay = (dayId: string, partial: Partial<ItineraryDay>) => {
    patch({
      itinerary: pkg.itinerary.map((d) => (d.id === dayId ? { ...d, ...partial } : d)),
    });
  };

  const addDay = () => {
    const nextNum = pkg.itinerary.length + 1;
    const newDay: ItineraryDay = {
      id: `day-${Date.now()}`,
      dayNumber: nextNum,
      title: `Day ${nextNum} Exploration`,
      location: pkg.destination,
      description: 'Add morning, afternoon, and evening details for this day.',
      activities: ['Guided experience'],
    };
    patch({ itinerary: [...pkg.itinerary, newDay] });
    setExpandedDay(newDay.id);
    notify(`Added Day ${nextNum}.`, 'info');
  };

  const removeDay = (dayId: string) => {
    const remaining = pkg.itinerary
      .filter((d) => d.id !== dayId)
      .map((d, idx) => ({ ...d, dayNumber: idx + 1 }));
    patch({ itinerary: remaining });
  };

  const moveDay = (index: number, delta: number) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= pkg.itinerary.length) return;
    const next = [...pkg.itinerary];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    patch({ itinerary: next.map((d, idx) => ({ ...d, dayNumber: idx + 1 })) });
  };

  const normalizeSlug = (raw: string) =>
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const duplicateSlug = state.packages.some((p) => p.id !== pkg.id && p.slug === pkg.slug && pkg.slug.length > 0);

  const readinessChecks = [
    { label: 'Cover image set', ok: Boolean(pkg.coverImage) },
    { label: 'Itinerary days match package duration', ok: pkg.itinerary.length === pkg.days },
    { label: 'Pricing or quote-only display configured', ok: pkg.showPrice === false || pkg.startingPriceSAR > 0 },
    { label: 'Highlights populated (2+)', ok: pkg.highlights.filter(Boolean).length >= 2 },
    { label: 'SEO title & description complete', ok: Boolean(pkg.seoTitle && pkg.seoDescription) },
  ];

  const relatedCandidates = state.packages.filter((p) => p.id !== pkg.id && p.status !== 'Archived');
  const selectedRelated = pkg.relatedPackageIds || [];

  return (
    <div className="lg:h-screen lg:overflow-hidden flex flex-col bg-[#F4F6FA]">
      {/* Sticky Header */}
      <header className="shrink-0 bg-white border-b border-[#CBD5E1] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              setCmsModule(pkg.isCruise ? 'cruises' : 'packages');
              navigate('cms-content', pkg.isCruise ? 'cruises' : 'packages');
            }}
            className="p-2 rounded-lg hover:bg-[#F1F5F9] text-[#475569] cursor-pointer shrink-0"
            aria-label="Back to content manager"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-extrabold text-[#0E2247] truncate">{pkg.title}</h1>
              <StatusLabel status={pkg.status} />
            </div>
            <div className="text-[11px] text-[#64748B] truncate">
              {pkg.isCruise ? 'Cruise Voyage' : 'Holiday Package'} · {pkg.days}D/{pkg.nights}N · Draft auto-saved
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
        {/* Left Section Nav */}
        <aside className="lg:col-span-3 xl:col-span-2 bg-white border-b lg:border-b-0 lg:border-r border-[#CBD5E1] lg:overflow-y-auto p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => setActiveSec(sec.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition-colors ${
                activeSec === sec.id ? 'bg-[#EBF1FA] text-[#1A438B]' : 'text-[#475569] hover:bg-[#F8FAFC]'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </aside>

        {/* Main Editor Pane */}
        <section className="lg:col-span-9 xl:col-span-10 lg:overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl bg-white rounded-xl border border-[#CBD5E1] p-5 sm:p-6 space-y-5">
            {activeSec === 'overview' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#334155] mb-1">Package Title</label>
                  <input
                    type="text"
                    value={pkg.title}
                    onChange={(e) => patch({ title: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">URL Slug</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={pkg.slug}
                      onChange={(e) => patch({ slug: e.target.value })}
                      onBlur={() => patch({ slug: normalizeSlug(pkg.slug || pkg.title) })}
                      className={`flex-1 px-3 py-2 text-sm font-mono bg-[#F8FAFC] border rounded-lg ${
                        duplicateSlug ? 'border-[#B91C1C]' : 'border-[#CBD5E1]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => patch({ slug: normalizeSlug(pkg.title) })}
                      className="px-2.5 py-2 rounded-lg text-[11px] font-bold bg-[#EBF1FA] text-[#1A438B] hover:bg-[#DCE7F7] cursor-pointer shrink-0"
                      title="Generate slug from package title"
                    >
                      Auto
                    </button>
                  </div>
                  {duplicateSlug && (
                    <p className="text-[11px] text-[#B91C1C] font-semibold mt-1">
                      Warning: Another package already uses this slug.
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Destination City / Area</label>
                  <input
                    type="text"
                    value={pkg.destination}
                    onChange={(e) => patch({ destination: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Country</label>
                  <input
                    type="text"
                    value={pkg.country}
                    onChange={(e) => patch({ country: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Region</label>
                  <select
                    value={pkg.region}
                    onChange={(e) => patch({ region: e.target.value as HolidayPackage['region'] })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  >
                    <option value="Europe">Europe</option>
                    <option value="Middle East">Middle East</option>
                    <option value="Asia">Asia</option>
                    <option value="Caucasus">Caucasus</option>
                    <option value="Cruises">Cruises</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Collection</label>
                  <select
                    value={pkg.collection}
                    onChange={(e) => patch({ collection: e.target.value as HolidayPackage['collection'] })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  >
                    <option value="Family">Family</option>
                    <option value="Honeymoon">Honeymoon</option>
                    <option value="Adventure">Adventure</option>
                    <option value="City Break">City Break</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Winter">Winter</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Days</label>
                    <input
                      type="number"
                      min={1}
                      value={pkg.days}
                      onChange={(e) => patch({ days: Math.max(1, Number(e.target.value) || 1) })}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Nights</label>
                    <input
                      type="number"
                      min={0}
                      value={pkg.nights}
                      onChange={(e) => patch({ nights: Math.max(0, Number(e.target.value) || 0) })}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#334155] mb-1">Short Summary</label>
                  <textarea
                    rows={2}
                    value={pkg.summary}
                    onChange={(e) => patch({ summary: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#334155] mb-1">Full Overview</label>
                  <textarea
                    rows={4}
                    value={pkg.overview}
                    onChange={(e) => patch({ overview: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#334155] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pkg.featured}
                    onChange={(e) => patch({ featured: e.target.checked })}
                    className="accent-[#1A438B] w-4 h-4"
                  />
                  Mark as Featured Holiday
                </label>
              </div>
            )}

            {activeSec === 'media' && (
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-2">Cover Image</label>
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <SmartImage
                      src={pkg.coverImage}
                      alt={pkg.title}
                      className="w-full sm:w-64 h-40 rounded-xl object-cover border border-[#CBD5E1]"
                    />
                    <div className="flex-1 w-full space-y-2">
                      <input
                        type="text"
                        value={pkg.coverImage}
                        onChange={(e) => patch({ coverImage: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        onClick={() => setMediaTarget('cover')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        Choose / Upload Cover
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-bold text-[#334155]">Gallery Images ({pkg.gallery.length})</label>
                    <button
                      onClick={() => setMediaTarget('gallery')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Image
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {pkg.gallery.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative rounded-lg overflow-hidden border border-[#CBD5E1] group">
                        <SmartImage src={url} alt={`Gallery ${idx + 1}`} className="w-full h-28 object-cover" />
                        <button
                          onClick={() => patch({ gallery: pkg.gallery.filter((_, i) => i !== idx) })}
                          className="absolute top-1.5 right-1.5 p-1 rounded bg-black/65 text-white opacity-90 hover:bg-[#B91C1C] cursor-pointer"
                          aria-label="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeSec === 'pricing' && (
              <div className="space-y-4">
                <label className="flex items-start gap-3 p-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pkg.showPrice !== false}
                    onChange={(e) => patch({ showPrice: e.target.checked })}
                    className="accent-[#1A438B] w-4 h-4 mt-0.5"
                  />
                  <div>
                    <div className="text-sm font-bold text-[#0E2247]">Display Starting Price Publicly</div>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Turn off to switch this package into Quote-Only mode (&ldquo;Request a Quote&rdquo; instead of a SAR price).
                    </p>
                  </div>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Starting Price (SAR)</label>
                    <input
                      type="number"
                      min={0}
                      value={pkg.startingPriceSAR}
                      onChange={(e) => patch({ startingPriceSAR: Math.max(0, Number(e.target.value) || 0) })}
                      disabled={pkg.showPrice === false}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Price / Quote Note</label>
                    <input
                      type="text"
                      value={pkg.priceNote}
                      onChange={(e) => patch({ priceNote: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Departure City</label>
                    <input
                      type="text"
                      value={pkg.departureCity}
                      onChange={(e) => patch({ departureCity: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">Best Season</label>
                    <input
                      type="text"
                      value={pkg.bestSeason}
                      onChange={(e) => patch({ bestSeason: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeSec === 'highlights' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0E2247]">Package Highlights</h2>
                  <button
                    onClick={() => patch({ highlights: [...pkg.highlights, 'New highlight'] })}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Highlight
                  </button>
                </div>
                {pkg.highlights.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => {
                        const next = [...pkg.highlights];
                        next[idx] = e.target.value;
                        patch({ highlights: next });
                      }}
                      className="flex-1 px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                    <button
                      onClick={() => patch({ highlights: pkg.highlights.filter((_, i) => i !== idx) })}
                      className="p-2 rounded text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                      aria-label="Remove highlight"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeSec === 'itinerary' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <div>
                    <h2 className="text-sm font-bold text-[#0E2247]">Day-wise Itinerary</h2>
                    <p
                      className={`text-xs mt-0.5 font-medium ${
                        pkg.itinerary.length === pkg.days ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    >
                      {pkg.itinerary.length} day(s) authored vs. {pkg.days} day(s) set in package duration
                    </p>
                  </div>
                  <button
                    onClick={addDay}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Day
                  </button>
                </div>

                <div className="space-y-2.5">
                  {pkg.itinerary.map((day, idx) => {
                    const open = expandedDay === day.id;
                    return (
                      <div key={day.id} className="rounded-xl border border-[#CBD5E1] overflow-hidden">
                        <div className="w-full px-4 py-3 bg-[#F8FAFC] flex items-center justify-between gap-2">
                          <button
                            onClick={() => setExpandedDay(open ? null : day.id)}
                            className="flex-1 flex items-center justify-between gap-2 text-left cursor-pointer min-w-0"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="px-2 py-0.5 rounded bg-[#1A438B] text-white text-[10px] font-bold font-mono shrink-0">
                                Day {day.dayNumber}
                              </span>
                              <span className="text-sm font-bold text-[#0F172A] truncate">{day.title}</span>
                            </div>
                            <span className="text-xs text-[#64748B] shrink-0 hidden sm:inline">{day.location}</span>
                          </button>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => moveDay(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded hover:bg-[#E2E8F0] disabled:opacity-30 cursor-pointer"
                              aria-label="Move day up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveDay(idx, 1)}
                              disabled={idx === pkg.itinerary.length - 1}
                              className="p-1 rounded hover:bg-[#E2E8F0] disabled:opacity-30 cursor-pointer"
                              aria-label="Move day down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        {open && (
                          <div className="p-4 space-y-3 border-t border-[#E2E8F0] bg-white">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={day.title}
                                onChange={(e) => updateDay(day.id, { title: e.target.value })}
                                placeholder="Day title"
                                className="px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                              />
                              <input
                                type="text"
                                value={day.location}
                                onChange={(e) => updateDay(day.id, { location: e.target.value })}
                                placeholder="Location"
                                className="px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                              />
                            </div>
                            <textarea
                              rows={3}
                              value={day.description}
                              onChange={(e) => updateDay(day.id, { description: e.target.value })}
                              placeholder="Day description"
                              className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <input
                                type="text"
                                value={day.meals || ''}
                                onChange={(e) => updateDay(day.id, { meals: e.target.value })}
                                placeholder="Meals (e.g. Breakfast)"
                                className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                              />
                              <input
                                type="text"
                                value={day.transport || ''}
                                onChange={(e) => updateDay(day.id, { transport: e.target.value })}
                                placeholder="Transport"
                                className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                              />
                              <input
                                type="text"
                                value={day.stay || ''}
                                onChange={(e) => updateDay(day.id, { stay: e.target.value })}
                                placeholder="Hotel / Stay"
                                className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                              />
                            </div>

                            {/* Day Image Picker */}
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-bold text-[#334155]">Day Photo (Optional)</label>
                              <div className="flex items-center gap-2">
                                {day.image && (
                                  <SmartImage
                                    src={day.image}
                                    alt={day.title}
                                    className="w-12 h-9 rounded object-cover border border-[#CBD5E1] shrink-0"
                                  />
                                )}
                                <input
                                  type="text"
                                  value={day.image || ''}
                                  onChange={(e) => updateDay(day.id, { image: e.target.value || undefined })}
                                  placeholder="Image URL"
                                  className="flex-1 px-3 py-1.5 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                                />
                                <button
                                  type="button"
                                  onClick={() => setMediaTarget({ type: 'day', dayId: day.id })}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#EBF1FA] text-[#1A438B] cursor-pointer shrink-0"
                                >
                                  <ImageIcon className="w-3.5 h-3.5" />
                                  Pick
                                </button>
                              </div>
                            </div>

                            {/* Activities List Editor */}
                            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                              <div className="flex items-center justify-between">
                                <label className="text-[11px] font-bold text-[#334155]">Key Activities</label>
                                <button
                                  type="button"
                                  onClick={() => updateDay(day.id, { activities: [...(day.activities || []), ''] })}
                                  className="text-[11px] font-bold text-[#1A438B] hover:underline cursor-pointer"
                                >
                                  + Add Activity
                                </button>
                              </div>
                              {(day.activities || []).map((act, aIdx) => (
                                <div key={aIdx} className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={act}
                                    onChange={(e) => {
                                      const nextActs = [...day.activities];
                                      nextActs[aIdx] = e.target.value;
                                      updateDay(day.id, { activities: nextActs });
                                    }}
                                    placeholder="Activity detail"
                                    className="flex-1 px-3 py-1.5 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDay(day.id, { activities: day.activities.filter((_, i) => i !== aIdx) })
                                    }
                                    className="p-1 text-[#B91C1C] cursor-pointer"
                                    aria-label="Remove activity"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>

                            <div className="flex justify-end">
                              <button
                                onClick={() => removeDay(day.id)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Remove Day
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeSec === 'stay' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Accommodation Summary</label>
                  <input
                    type="text"
                    value={pkg.hotelSummary}
                    onChange={(e) => patch({ hotelSummary: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Transport Summary</label>
                  <input
                    type="text"
                    value={pkg.transportSummary}
                    onChange={(e) => patch({ transportSummary: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                {pkg.isCruise && (
                  <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#0E7490] mb-1">Cruise Line / Ship</label>
                      <input
                        type="text"
                        value={pkg.cruiseLine || ''}
                        onChange={(e) => patch({ cruiseLine: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0E7490] mb-1">Embarkation Port</label>
                      <input
                        type="text"
                        value={pkg.embarkationPort || ''}
                        onChange={(e) => patch({ embarkationPort: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0E7490] mb-1">Cabin Category</label>
                      <input
                        type="text"
                        value={pkg.cabinCategory || ''}
                        onChange={(e) => patch({ cabinCategory: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeSec === 'inclusions' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#15803D]">Inclusions</h3>
                    <button
                      onClick={() => patch({ inclusions: [...pkg.inclusions, ''] })}
                      className="text-xs font-bold text-[#1A438B] cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                  {pkg.inclusions.map((inc, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={inc}
                        onChange={(e) => {
                          const next = [...pkg.inclusions];
                          next[idx] = e.target.value;
                          patch({ inclusions: next });
                        }}
                        className="flex-1 px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        onClick={() => patch({ inclusions: pkg.inclusions.filter((_, i) => i !== idx) })}
                        className="p-1.5 text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#B91C1C]">Exclusions</h3>
                    <button
                      onClick={() => patch({ exclusions: [...pkg.exclusions, ''] })}
                      className="text-xs font-bold text-[#1A438B] cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                  {pkg.exclusions.map((exc, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={exc}
                        onChange={(e) => {
                          const next = [...pkg.exclusions];
                          next[idx] = e.target.value;
                          patch({ exclusions: next });
                        }}
                        className="flex-1 px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                      <button
                        onClick={() => patch({ exclusions: pkg.exclusions.filter((_, i) => i !== idx) })}
                        className="p-1.5 text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSec === 'travel' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Visa Note</label>
                  <textarea
                    rows={3}
                    value={pkg.travelInfo.visaNote}
                    onChange={(e) => patch({ travelInfo: { ...pkg.travelInfo, visaNote: e.target.value } })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Flight Note</label>
                  <textarea
                    rows={3}
                    value={pkg.travelInfo.flightNote}
                    onChange={(e) => patch({ travelInfo: { ...pkg.travelInfo, flightNote: e.target.value } })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Hotel Standard</label>
                  <textarea
                    rows={3}
                    value={pkg.travelInfo.hotelStandard}
                    onChange={(e) => patch({ travelInfo: { ...pkg.travelInfo, hotelStandard: e.target.value } })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">Cancellation Policy Note</label>
                  <textarea
                    rows={3}
                    value={pkg.travelInfo.cancellationNote}
                    onChange={(e) => patch({ travelInfo: { ...pkg.travelInfo, cancellationNote: e.target.value } })}
                    className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
              </div>
            )}

            {activeSec === 'related' && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold text-[#0E2247]">Related Packages</h2>
                <p className="text-xs text-[#64748B]">Select packages recommended alongside this itinerary.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {relatedCandidates.map((cand) => {
                    const checked = selectedRelated.includes(cand.id);
                    return (
                      <label
                        key={cand.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${
                          checked ? 'bg-[#EBF1FA] border-[#1A438B]' : 'bg-[#F8FAFC] border-[#CBD5E1]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            patch({
                              relatedPackageIds: checked
                                ? selectedRelated.filter((id) => id !== cand.id)
                                : [...selectedRelated, cand.id],
                            })
                          }
                          className="accent-[#1A438B]"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0F172A] truncate">{cand.title}</div>
                          <div className="text-[11px] text-[#64748B]">{cand.destination}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {activeSec === 'seo' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">SEO Title</label>
                    <input
                      type="text"
                      value={pkg.seoTitle}
                      onChange={(e) => patch({ seoTitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1">SEO Meta Description</label>
                    <textarea
                      rows={3}
                      value={pkg.seoDescription}
                      onChange={(e) => patch({ seoDescription: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Publication Readiness</h3>
                  {readinessChecks.map((check) => (
                    <div key={check.label} className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className={`w-4 h-4 ${check.ok ? 'text-[#15803D]' : 'text-[#CBD5E1]'}`} />
                      <span className={check.ok ? 'text-[#0F172A] font-medium' : 'text-[#64748B]'}>{check.label}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  {pkg.status === 'Archived' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => {
                          restorePackage(pkg.id);
                          setConfirmDelete(false);
                          notify('Package restored to Draft.', 'info');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#15803D] bg-[#DCFCE7] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore to Draft
                      </button>
                      {confirmDelete ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              const backMod = pkg.isCruise ? 'cruises' : 'packages';
                              deletePackage(pkg.id);
                              setCmsModule(backMod);
                              navigate('cms-content', backMod);
                              notify(`Permanently deleted "${pkg.title}" from draft.`, 'info');
                            }}
                            className="px-3 py-2 rounded-lg text-xs font-bold text-white bg-[#B91C1C] hover:bg-[#991B1B] cursor-pointer"
                          >
                            Confirm Permanent Delete
                          </button>
                          <button
                            onClick={() => setConfirmDelete(false)}
                            className="px-2.5 py-2 rounded-lg text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#B91C1C] bg-[#FEE2E2] hover:bg-[#FECACA] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Package
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        archivePackage(pkg.id);
                        notify('Package moved to Archived.', 'info');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#B45309] bg-[#FFF4EB] cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Archive Package
                    </button>
                  )}
                  <button
                    onClick={() => {
                      updatePackage({ ...pkg, status: 'Published', updatedAt: new Date().toISOString().slice(0, 10) });
                      notify('Status marked Published in draft. Click "Publish Changes" above to push live.', 'info');
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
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
          mediaTarget === 'cover'
            ? pkg.coverImage
            : mediaTarget && typeof mediaTarget === 'object'
            ? pkg.itinerary.find((d) => d.id === mediaTarget.dayId)?.image
            : undefined
        }
        onSelect={(url) => {
          if (mediaTarget === 'cover') patch({ coverImage: url });
          if (mediaTarget === 'gallery' && !pkg.gallery.includes(url)) patch({ gallery: [...pkg.gallery, url] });
          if (mediaTarget && typeof mediaTarget === 'object') {
            updateDay(mediaTarget.dayId, { image: url });
          }
          setMediaTarget(null);
        }}
      />

      <DraftPreviewModal open={previewOpen} onClose={() => setPreviewOpen(false)} title={pkg.title}>
        <div className="bg-white">
          <div className="relative h-64 sm:h-80 bg-[#0E2247]">
            <SmartImage src={pkg.coverImage} alt={pkg.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/90 via-[#0E2247]/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F58A27]">
                {pkg.region} · {pkg.collection}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">{pkg.title}</h2>
              <div className="text-xs text-white/85 mt-1">
                {pkg.destination}, {pkg.country} · {pkg.days} Days / {pkg.nights} Nights
              </div>
            </div>
          </div>
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#F4F6FA] border border-[#CBD5E1]">
              <div>
                <div className="text-[11px] font-bold uppercase text-[#64748B]">Displayed Price</div>
                <div className="text-xl font-extrabold text-[#0E2247]">
                  {pkg.showPrice === false ? 'Request a Quote' : `SAR ${pkg.startingPriceSAR.toLocaleString()}`}
                </div>
                <div className="text-xs text-[#64748B]">{pkg.priceNote}</div>
              </div>
              <span className="px-4 py-2 rounded-lg bg-[#F58A27] text-white text-xs font-bold">
                Request Package Quote
              </span>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">{pkg.overview}</p>
            <div>
              <h3 className="text-sm font-bold text-[#0E2247] mb-2">Itinerary Snapshot ({pkg.itinerary.length} Days)</h3>
              <div className="space-y-2">
                {pkg.itinerary.map((d) => (
                  <div key={d.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="text-xs font-bold text-[#1A438B]">
                      Day {d.dayNumber}: {d.title}
                    </div>
                    <p className="text-xs text-[#475569] mt-0.5">{d.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </DraftPreviewModal>
    </div>
  );
}
