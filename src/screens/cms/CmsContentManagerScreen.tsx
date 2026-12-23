import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Search,
  Copy,
  Archive,
  RotateCcw,
  FileEdit,
  X,
  ArrowUp,
  ArrowDown,
  Trash2,
  Upload,
  Link2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  CmsModuleId,
  DestinationGuide,
  HolidayPackage,
  MediaAsset,
  PublishStatus,
  ScreenId,
  SeasonalOffer,
  TravelGuidePost,
} from '../../types';
import { StatusLabel } from '../../components/StatusText';
import { SmartImage } from '../../components/SmartImage';
import { MediaLibraryModal } from '../../components/MediaLibraryModal';
import { InquiriesManagerPanel } from '../../components/cms/InquiriesManagerPanel';
import { TargetParamPicker } from '../../components/cms/TargetParamPicker';

const MODULE_META: Record<CmsModuleId, { title: string; desc: string }> = {
  packages: { title: 'Holiday Packages', desc: 'Manage international holiday packages, statuses, and quick readiness checks.' },
  cruises: { title: 'Cruise Voyages', desc: 'Manage seasonal cruise itineraries, ships, and embarkation ports.' },
  services: { title: 'Travel Services', desc: 'Control visibility and open the dedicated editor for each travel service page.' },
  destinations: { title: 'Countries & Cities', desc: 'Manage destination guides, Top City flags, and publication status.' },
  'top-cities': { title: 'Top 10 Cities', desc: 'Reorder and curate the featured numbered cities rail on A01 and A07.' },
  offers: { title: 'Seasonal Offers', desc: 'Create, edit, publish, or remove promotional cards on the homepage.' },
  collections: { title: 'Travel Collections', desc: 'Overview of holiday package grouping across traveler styles.' },
  guides: { title: 'Travel Guides', desc: 'Publish or hide advisory articles shown in the homepage Travel Guides rail.' },
  media: { title: 'Media Library', desc: 'Upload compressed photos to local browser storage (IndexedDB), register URLs, edit alt text, and clean up unused assets.' },
  inquiries: { title: 'Customer Inquiries', desc: 'Track incoming quote requests, update CRM statuses, save advisor notes, and export CSV.' },
};

const PAGE_SIZE = 6;

export function CmsContentManagerScreen() {
  const {
    state,
    nav,
    cmsModule,
    setCmsModule,
    navigate,
    hasUnpublishedChanges,
    pendingChangesCount,
    createPackage,
    duplicatePackage,
    archivePackage,
    restorePackage,
    deletePackage,
    updateService,
    updateDestination,
    createDestination,
    deleteDestination,
    updateOffer,
    createOffer,
    deleteOffer,
    updateGuide,
    createGuide,
    deleteGuide,
    addMediaAsset,
    updateMediaAsset,
    deleteMediaAsset,
    uploadMediaFile,
    cmsCollectionFilter,
    setCmsCollectionFilter,
    publishAllChanges,
    notify,
  } = useStore();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PublishStatus>('All');
  const [page, setPage] = useState(1);
  const [drawerPkgId, setDrawerPkgId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<'overview' | 'readiness' | 'usage'>('overview');

  // Content editor modals state
  const [editingOffer, setEditingOffer] = useState<SeasonalOffer | null>(null);
  const [editingDest, setEditingDest] = useState<DestinationGuide | null>(null);
  const [destTab, setDestTab] = useState<'basics' | 'why' | 'neighborhoods' | 'attractions' | 'seasons'>('basics');
  const [editingGuide, setEditingGuide] = useState<TravelGuidePost | null>(null);
  const [editingMedia, setEditingMedia] = useState<MediaAsset | null>(null);
  const [mediaPickerTarget, setMediaPickerTarget] = useState<
    | 'offer'
    | 'destination'
    | 'guide'
    | { type: 'neighborhood'; idx: number }
    | { type: 'attraction'; idx: number }
    | null
  >(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Media upload & filter state
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCat, setMediaCat] = useState<MediaAsset['category']>('Packages');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaCatFilter, setMediaCatFilter] = useState<'All' | MediaAsset['category']>('All');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const createHandledRef = useRef(false);

  const createNewDraftPackage = (isCruise = false) => {
    const now = new Date().toISOString().slice(0, 10);
    const id = `pkg-${Date.now()}`;
    const pkg: HolidayPackage = {
      id,
      slug: `new-${isCruise ? 'cruise' : 'package'}-${String(Date.now()).slice(-5)}`,
      title: isCruise ? 'New Cruise Voyage' : 'New Holiday Package',
      destination: 'To Be Defined',
      country: 'Country',
      region: isCruise ? 'Cruises' : 'Europe',
      collection: isCruise ? 'Luxury' : 'Family',
      nights: 4,
      days: 5,
      startingPriceSAR: 0,
      showPrice: false,
      priceNote: 'Request a tailored quotation',
      departureCity: 'Riyadh',
      bestSeason: 'Year-round',
      coverImage: state.media[0]?.url || '',
      gallery: state.media[0]?.url ? [state.media[0].url] : [],
      summary: 'Draft package awaiting full editorial details.',
      overview: 'Update overview, pricing, gallery, and day-wise itinerary before publishing.',
      highlights: ['Curated stay & transfers'],
      itinerary: [
        {
          id: `day-${Date.now()}`,
          dayNumber: 1,
          title: 'Arrival & Hotel Check-In',
          location: 'Primary City',
          description: 'Private airport arrival transfer and check-in at your selected hotel.',
          activities: ['Airport welcome', 'Hotel check-in'],
        },
      ],
      inclusions: ['Selected accommodation', 'Airport transfers'],
      exclusions: ['Personal expenses', 'Travel insurance'],
      travelInfo: {
        visaNote: 'Confirm visa requirements with an Azmeel advisor.',
        flightNote: 'Flights quoted based on departure city.',
        hotelStandard: '4-star and 5-star options available.',
        cancellationNote: 'Flexible terms apply per airline and hotel rules.',
      },
      hotelSummary: 'Handpicked centrally located hotels',
      transportSummary: 'Private transfers and optional flights',
      ...(isCruise
        ? {
            isCruise: true,
            cruiseLine: 'To Be Assigned',
            embarkationPort: 'Jeddah / Europe Port',
            cabinCategory: 'Balcony Stateroom',
          }
        : {}),
      status: 'Draft',
      featured: false,
      updatedAt: now,
      seoTitle: 'New Holiday Package | Azmeel Travels',
      seoDescription: 'Draft itinerary managed in Azmeel Travels CMS.',
    };
    createPackage(pkg);
    notify(`Created draft ${isCruise ? 'cruise' : 'package'}.`, 'info');
    navigate('cms-package-editor', id);
  };

  // Fix openCreate bug: trigger cleanly once inside useEffect when Dashboard links to #/cms-content/new
  useEffect(() => {
    if (nav.screen === 'cms-content' && nav.param === 'new' && !createHandledRef.current) {
      createHandledRef.current = true;
      createNewDraftPackage(false);
    }
    if (nav.param !== 'new') {
      createHandledRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav.screen, nav.param]);

  useEffect(() => {
    setPage(1);
    setStatusFilter('All');
    setQuery('');
    setDrawerPkgId(null);
    setConfirmDeleteId(null);
  }, [cmsModule]);

  const modulePackages = useMemo(() => {
    if (cmsModule === 'cruises') return state.packages.filter((p) => p.isCruise);
    return state.packages.filter((p) => !p.isCruise);
  }, [state.packages, cmsModule]);

  const statusCounts = useMemo(() => {
    const counts: Record<'All' | PublishStatus, number> = {
      All: modulePackages.length,
      Published: 0,
      Draft: 0,
      'Unpublished Changes': 0,
      Archived: 0,
    };
    modulePackages.forEach((p) => {
      counts[p.status] = (counts[p.status] || 0) + 1;
    });
    return counts;
  }, [modulePackages]);

  const filteredPackages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modulePackages.filter((p) => {
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchCol = cmsModule !== 'packages' || !cmsCollectionFilter || p.collection === cmsCollectionFilter;
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q);
      return matchStatus && matchCol && matchQ;
    });
  }, [modulePackages, query, statusFilter, cmsModule, cmsCollectionFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPackages.length / PAGE_SIZE));
  const pagedPackages = filteredPackages.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const drawerPkg = state.packages.find((p) => p.id === drawerPkgId) || null;

  const getReadiness = (pkg: HolidayPackage) => [
    { label: 'Cover image assigned', ok: Boolean(pkg.coverImage) },
    { label: 'At least 2 itinerary days', ok: pkg.itinerary.length >= 2 },
    { label: 'Summary & overview complete', ok: pkg.summary.length > 20 && pkg.overview.length > 30 },
    { label: 'SEO title & meta description', ok: Boolean(pkg.seoTitle && pkg.seoDescription) },
    { label: 'Pricing or quote-only configured', ok: pkg.showPrice === false || pkg.startingPriceSAR > 0 },
  ];

  // Top 10 Cities helpers
  const topCities = useMemo(
    () =>
      state.destinations
        .filter((d) => d.isTopCity)
        .sort((a, b) => (a.topCityOrder || 99) - (b.topCityOrder || 99)),
    [state.destinations]
  );

  const moveTopCity = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= topCities.length) return;
    const copy = [...topCities];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    copy.forEach((city, idx) => {
      updateDestination({
        ...city,
        topCityOrder: idx + 1,
        status: city.status === 'Draft' ? 'Draft' : 'Unpublished Changes',
        updatedAt: new Date().toISOString().slice(0, 10),
      });
    });
    notify(`Updated Top Cities order for ${moved.name}.`, 'info');
  };

  const toggleTopCity = (dst: DestinationGuide) => {
    const next = !dst.isTopCity;
    updateDestination({
      ...dst,
      isTopCity: next,
      topCityOrder: next ? topCities.length + 1 : undefined,
      status: dst.status === 'Draft' ? 'Draft' : 'Unpublished Changes',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const usedMediaUrls = useMemo(() => {
    const urls = new Set<string>();
    state.packages.forEach((p) => {
      if (p.coverImage) urls.add(p.coverImage);
      p.gallery.forEach((g) => urls.add(g));
    });
    state.campaigns.forEach((c) => urls.add(c.image));
    state.destinations.forEach((d) => urls.add(d.heroImage));
    state.services.forEach((s) => urls.add(s.heroImage));
    state.offers.forEach((o) => urls.add(o.image));
    state.guides.forEach((g) => urls.add(g.image));
    return urls;
  }, [state]);

  const handleMediaUrlAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaUrl.trim().startsWith('http')) {
      notify('Please provide a valid http(s) URL.', 'warning');
      return;
    }
    addMediaAsset({
      id: `med-${Date.now()}`,
      title: mediaTitle.trim() || 'Travel Image',
      url: mediaUrl.trim(),
      category: mediaCat,
      dimensions: 'External',
      alt: mediaTitle.trim() || 'Travel photograph',
      uploadedAt: new Date().toISOString().slice(0, 10),
      source: 'external',
    });
    setMediaUrl('');
    setMediaTitle('');
    notify('Image URL registered in Media Library.');
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadMediaFile(file, {
        title: mediaTitle.trim() || undefined,
        category: mediaCat,
      });
      setMediaTitle('');
      notify(`Saved "${asset.title}" to browser storage (IndexedDB).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'warning');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const filteredMedia = useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    return state.media.filter((asset) => {
      const matchCat = mediaCatFilter === 'All' || asset.category === mediaCatFilter;
      const matchQ =
        !q ||
        asset.title.toLowerCase().includes(q) ||
        asset.alt.toLowerCase().includes(q) ||
        asset.url.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [state.media, mediaSearch, mediaCatFilter]);

  const newInquiryCount = useMemo(
    () => state.inquiries.filter((i) => !i.status || i.status === 'New').length,
    [state.inquiries]
  );

  const meta = MODULE_META[cmsModule];

  return (
    <div className="min-h-screen bg-[#F4F6FA] pb-12">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#CBD5E1] px-4 sm:px-6 py-4">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0E2247]">{meta.title}</h1>
            <p className="text-xs text-[#475569] mt-0.5">{meta.desc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(cmsModule === 'packages' || cmsModule === 'cruises') && (
              <button
                onClick={() => createNewDraftPackage(cmsModule === 'cruises')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {cmsModule === 'cruises' ? 'New Cruise' : 'New Package'}
              </button>
            )}
            {cmsModule === 'destinations' && (
              <button
                onClick={() =>
                  setEditingDest({
                    id: `dst-${Date.now()}`,
                    slug: '',
                    name: '',
                    country: '',
                    region: 'Europe',
                    heroImage: state.media[0]?.url || '',
                    tagline: '',
                    overview: '',
                    flightDuration: '5–6 hours direct',
                    currency: 'EUR (€)',
                    language: 'English',
                    bestMonths: 'May – Oct',
                    visaSummary: 'Check visa requirements',
                    timeZone: 'GMT+1',
                    isTopCity: false,
                    whyVisit: [],
                    neighborhoods: [],
                    attractions: [],
                    experiences: [],
                    seasons: [],
                    practicalInfo: [],
                    relatedSlugs: [],
                    status: 'Draft',
                    updatedAt: new Date().toISOString().slice(0, 10),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Destination
              </button>
            )}
            {cmsModule === 'guides' && (
              <button
                onClick={() =>
                  setEditingGuide({
                    id: `gd-${Date.now()}`,
                    title: '',
                    category: 'Planning Tips',
                    readTime: '4 min read',
                    status: 'Draft',
                    updatedAt: new Date().toISOString().slice(0, 10),
                    summary: '',
                    body: '',
                    relatedDestinationSlug: state.destinations[0]?.slug || undefined,
                    image: state.media[0]?.url || '',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Guide Article
              </button>
            )}
            {cmsModule === 'offers' && (
              <button
                onClick={() =>
                  setEditingOffer({
                    id: `off-${Date.now()}`,
                    title: '',
                    subtitle: '',
                    priceHint: 'Starting from SAR 3,900',
                    badge: 'Seasonal',
                    image: state.media[0]?.url || '',
                    targetScreen: 'packages',
                    status: 'Draft',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Offer
              </button>
            )}
            <button
              onClick={publishAllChanges}
              disabled={!hasUnpublishedChanges}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#F58A27] hover:bg-[#E07616] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Publish{pendingChangesCount > 0 ? ` (${pendingChangesCount})` : ''}
            </button>
          </div>
        </div>

        {/* Module Sub-Tabs */}
        <div className="max-w-[1440px] mx-auto mt-3 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(Object.keys(MODULE_META) as CmsModuleId[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setCmsModule(m);
                navigate('cms-content', m);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                cmsModule === m ? 'bg-[#0E2247] text-white' : 'text-[#475569] hover:bg-[#F1F5F9]'
              }`}
            >
              {MODULE_META[m].title}
              {m === 'inquiries' && newInquiryCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F58A27] text-white">
                  {newInquiryCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {/* PACKAGES & CRUISES */}
        {(cmsModule === 'packages' || cmsModule === 'cruises') && (
          <>
            {/* Status Filter Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {(['All', 'Published', 'Draft', 'Unpublished Changes', 'Archived'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#EBF1FA] border-[#1A438B] text-[#0E2247]'
                      : 'bg-white border-[#CBD5E1] hover:border-[#1A438B]/50 text-[#334155]'
                  }`}
                >
                  <div className="text-[11px] font-semibold truncate">{st}</div>
                  <div className="text-xl font-extrabold font-mono tabular-nums mt-0.5">{statusCounts[st]}</div>
                </button>
              ))}
            </div>

            {/* Search Bar & Collection Filter */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`Search ${cmsModule}...`}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg"
                />
              </div>
              {cmsModule === 'packages' && cmsCollectionFilter && (
                <button
                  onClick={() => {
                    setCmsCollectionFilter('');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[#EBF1FA] text-[#1A438B] border border-[#1A438B]/20 hover:bg-[#DCE7F7] cursor-pointer"
                >
                  Collection: {cmsCollectionFilter}
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <tr>
                      <th className="px-5 py-3">Package</th>
                      <th className="px-4 py-3">Destination</th>
                      <th className="px-4 py-3">Duration</th>
                      <th className="px-4 py-3">Price Display</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {pagedPackages.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#64748B]">
                          No items match your current filter.
                        </td>
                      </tr>
                    ) : (
                      pagedPackages.map((pkg) => (
                        <tr
                          key={pkg.id}
                          onClick={() => setDrawerPkgId(pkg.id)}
                          className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <SmartImage
                                src={pkg.coverImage}
                                alt={pkg.title}
                                className="w-12 h-9 rounded-lg object-cover shrink-0 bg-[#E2E8F0]"
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-[#0F172A] truncate max-w-[240px]">{pkg.title}</div>
                                <div className="text-[11px] text-[#64748B]">{pkg.collection}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-[#334155]">{pkg.destination}, {pkg.country}</td>
                          <td className="px-4 py-3 text-xs font-mono tabular-nums text-[#475569]">
                            {pkg.days}D / {pkg.nights}N
                          </td>
                          <td className="px-4 py-3 text-xs font-mono tabular-nums text-[#0E2247]">
                            {pkg.showPrice === false ? 'Quote Only' : `SAR ${pkg.startingPriceSAR.toLocaleString()}`}
                          </td>
                          <td className="px-4 py-3">
                            <StatusLabel status={pkg.status} />
                          </td>
                          <td className="px-5 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => navigate('cms-package-editor', pkg.id)}
                                className="p-1.5 rounded-lg text-[#1A438B] hover:bg-[#EBF1FA] cursor-pointer"
                                title="Open Full Editor"
                              >
                                <FileEdit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  const dup = duplicatePackage(pkg.id);
                                  if (dup) notify(`Duplicated "${pkg.title}" as draft.`);
                                }}
                                className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                                title="Duplicate as Draft"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                              {pkg.status === 'Archived' ? (
                                <span className="inline-flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      restorePackage(pkg.id);
                                      notify(`Restored "${pkg.title}" to Draft.`, 'info');
                                    }}
                                    className="p-1.5 rounded-lg text-[#15803D] hover:bg-[#DCFCE7] cursor-pointer"
                                    title="Restore to Draft"
                                  >
                                    <RotateCcw className="w-4 h-4" />
                                  </button>
                                  {confirmDeleteId === pkg.id ? (
                                    <>
                                      <button
                                        onClick={() => {
                                          deletePackage(pkg.id);
                                          setConfirmDeleteId(null);
                                          if (drawerPkgId === pkg.id) setDrawerPkgId(null);
                                          notify(`Permanently deleted "${pkg.title}" from draft.`, 'info');
                                        }}
                                        className="px-2 py-0.5 rounded bg-[#B91C1C] text-white text-[10px] font-bold cursor-pointer"
                                      >
                                        Delete
                                      </button>
                                      <button
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="px-1 text-[10px] font-semibold text-[#64748B] cursor-pointer"
                                      >
                                        No
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      onClick={() => setConfirmDeleteId(pkg.id)}
                                      className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                                      title="Delete Permanently"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </span>
                              ) : (
                                <button
                                  onClick={() => {
                                    archivePackage(pkg.id);
                                    notify(`Archived "${pkg.title}".`, 'info');
                                  }}
                                  className="p-1.5 rounded-lg text-[#B45309] hover:bg-[#FFF4EB] cursor-pointer"
                                  title="Archive"
                                >
                                  <Archive className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-5 py-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#475569]">
                  <span>
                    Page {page} of {totalPages} · {filteredPackages.length} items
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-1.5 rounded border border-[#CBD5E1] disabled:opacity-40 cursor-pointer"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="p-1.5 rounded border border-[#CBD5E1] disabled:opacity-40 cursor-pointer"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* SERVICES */}
        {cmsModule === 'services' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.services.map((srv) => (
              <div key={srv.id} className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden flex flex-col">
                <div className="h-32 relative bg-[#0E2247]">
                  <SmartImage src={srv.heroImage} alt={srv.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/80 to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3 text-white font-bold text-sm">{srv.name}</div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <StatusLabel status={srv.status} />
                      <span className="text-[#64748B] font-mono">{srv.faqs.length} FAQs</span>
                    </div>
                    <div className="flex flex-wrap gap-3 pt-1">
                      <label className="inline-flex items-center gap-1.5 text-[#334155] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={srv.pageActive}
                          onChange={(e) =>
                            updateService({ ...srv, pageActive: e.target.checked, status: 'Unpublished Changes' })
                          }
                          className="accent-[#1A438B]"
                        />
                        Page Active
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[#334155] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={srv.showInHeader}
                          onChange={(e) =>
                            updateService({ ...srv, showInHeader: e.target.checked, status: 'Unpublished Changes' })
                          }
                          className="accent-[#1A438B]"
                        />
                        Header
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[#334155] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={srv.showOnHomepage}
                          onChange={(e) =>
                            updateService({ ...srv, showOnHomepage: e.target.checked, status: 'Unpublished Changes' })
                          }
                          className="accent-[#1A438B]"
                        />
                        Homepage
                      </label>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate('cms-page-editor', srv.id)}
                    className="w-full py-2 rounded-lg text-xs font-bold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] cursor-pointer"
                  >
                    Open Service Page Editor
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DESTINATIONS */}
        {cmsModule === 'destinations' && (
          <div className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3">Destination</th>
                    <th className="px-4 py-3">Region</th>
                    <th className="px-4 py-3">Top City Rail</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {state.destinations.map((dst) => (
                    <tr key={dst.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <SmartImage src={dst.heroImage} alt={dst.name} className="w-11 h-8 rounded object-cover" />
                          <div>
                            <div className="font-bold text-[#0F172A]">{dst.name}</div>
                            <div className="text-[11px] text-[#64748B]">{dst.country}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#475569]">{dst.region}</td>
                      <td className="px-4 py-3 text-xs">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={dst.isTopCity}
                            onChange={() => toggleTopCity(dst)}
                            className="accent-[#1A438B]"
                          />
                          {dst.isTopCity ? `Featured (#${dst.topCityOrder || '—'})` : 'Directory only'}
                        </label>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() =>
                            updateDestination({
                              ...dst,
                              status: dst.status === 'Published' ? 'Draft' : 'Published',
                              updatedAt: new Date().toISOString().slice(0, 10),
                            })
                          }
                          className="cursor-pointer"
                        >
                          <StatusLabel status={dst.status} />
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => {
                              setDestTab('basics');
                              setEditingDest(dst);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#1A438B] hover:underline cursor-pointer"
                          >
                            <FileEdit className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => navigate('destination', dst.slug)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] hover:text-[#1A438B] cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View
                          </button>
                          {confirmDeleteId === dst.id ? (
                            <span className="inline-flex items-center gap-1">
                              <button
                                onClick={() => {
                                  deleteDestination(dst.id);
                                  setConfirmDeleteId(null);
                                  notify(`Removed "${dst.name}" from draft.`, 'info');
                                }}
                                className="px-2 py-0.5 rounded bg-[#B91C1C] text-white text-[11px] font-bold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1.5 py-0.5 text-[11px] font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(dst.id)}
                              className="p-1 text-[#B91C1C] hover:bg-[#FEE2E2] rounded cursor-pointer"
                              aria-label={`Delete ${dst.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TOP 10 CITIES */}
        {cmsModule === 'top-cities' && (
          <div className="max-w-3xl bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0E2247]">Ordered Top Cities Spotlight</h2>
                <p className="text-xs text-[#64748B]">Controls the numbered order on both A01 Homepage and A07 Destinations.</p>
              </div>
              <span className="text-xs font-mono font-bold text-[#1A438B]">{topCities.length} active</span>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {topCities.map((city, idx) => (
                <div key={city.id} className="px-5 py-3 flex items-center gap-3">
                  <span className="w-7 text-center font-mono text-sm font-extrabold text-[#F58A27]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <SmartImage src={city.heroImage} alt={city.name} className="w-12 h-9 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-[#0F172A] truncate">{city.name}</div>
                    <div className="text-xs text-[#64748B]">{city.country} · {city.region}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moveTopCity(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded hover:bg-[#F1F5F9] disabled:opacity-30 cursor-pointer"
                      aria-label="Move city up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveTopCity(idx, 1)}
                      disabled={idx === topCities.length - 1}
                      className="p-1.5 rounded hover:bg-[#F1F5F9] disabled:opacity-30 cursor-pointer"
                      aria-label="Move city down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleTopCity(city)}
                      className="px-2.5 py-1 rounded text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFERS */}
        {cmsModule === 'offers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.offers.map((offer) => (
              <div key={offer.id} className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden flex flex-col">
                <div className="h-36 relative bg-[#0E2247]">
                  <SmartImage src={offer.image} alt={offer.title} className="w-full h-full object-cover" />
                  {offer.badge && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#F58A27] text-white text-[10px] font-bold">
                      {offer.badge}
                    </span>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#0F172A]">{offer.title}</div>
                    <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{offer.subtitle}</p>
                    <div className="text-xs font-bold text-[#1A438B] mt-2">{offer.priceHint}</div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                    <button
                      onClick={() =>
                        updateOffer({
                          ...offer,
                          status: offer.status === 'Published' ? 'Draft' : 'Published',
                        })
                      }
                      className="cursor-pointer"
                      title="Toggle Published / Draft"
                    >
                      <StatusLabel status={offer.status} />
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingOffer(offer)}
                        className="text-xs font-bold text-[#1A438B] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          updateOffer({
                            ...offer,
                            status: offer.status === 'Published' ? 'Draft' : 'Published',
                          })
                        }
                        className="text-xs font-semibold text-[#475569] hover:text-[#1A438B] cursor-pointer"
                      >
                        {offer.status === 'Published' ? 'Draft' : 'Publish'}
                      </button>
                      {confirmDeleteId === offer.id ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            onClick={() => {
                              deleteOffer(offer.id);
                              setConfirmDeleteId(null);
                              notify('Offer removed from draft.', 'info');
                            }}
                            className="px-1.5 py-0.5 rounded bg-[#B91C1C] text-white text-[10px] font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[10px] font-semibold text-[#64748B] cursor-pointer"
                          >
                            No
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(offer.id)}
                          className="p-1 text-[#B91C1C] hover:bg-[#FEE2E2] rounded cursor-pointer"
                          aria-label="Delete offer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* COLLECTIONS */}
        {cmsModule === 'collections' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(['Family', 'Honeymoon', 'Adventure', 'City Break', 'Luxury', 'Winter'] as const).map((col) => {
              const items = state.packages.filter((p) => p.collection === col && p.status !== 'Archived');
              return (
                <button
                  key={col}
                  onClick={() => {
                    setCmsCollectionFilter(col);
                    setCmsModule('packages');
                    navigate('cms-content', 'packages');
                  }}
                  className="bg-white rounded-xl border border-[#CBD5E1] p-5 text-left hover:border-[#1A438B] transition-colors cursor-pointer"
                >
                  <div className="text-base font-extrabold text-[#0E2247]">{col}</div>
                  <div className="text-2xl font-extrabold font-mono text-[#1A438B] mt-2">{items.length}</div>
                  <div className="text-xs text-[#64748B] mt-1">
                    {items.filter((i) => i.status === 'Published').length} published packages
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* GUIDES */}
        {cmsModule === 'guides' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {state.guides.map((guide) => (
              <div key={guide.id} className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden flex flex-col">
                <SmartImage src={guide.image} alt={guide.title} className="w-full h-36 object-cover bg-[#E2E8F0]" />
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-[#0E7490]">
                      {guide.category} · {guide.readTime}
                    </div>
                    <div className="text-sm font-bold text-[#0F172A] mt-1">{guide.title}</div>
                    <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{guide.summary}</p>
                    {guide.body && (
                      <div className="text-[11px] text-[#94A3B8] mt-1.5 font-mono">
                        {guide.body.split(/\n\s*\n/).filter(Boolean).length} paragraph(s)
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                    <StatusLabel status={guide.status} />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingGuide(guide)}
                        className="text-xs font-bold text-[#1A438B] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          updateGuide({
                            ...guide,
                            status: guide.status === 'Published' ? 'Draft' : 'Published',
                            updatedAt: new Date().toISOString().slice(0, 10),
                          })
                        }
                        className="text-xs font-semibold text-[#475569] hover:text-[#1A438B] cursor-pointer"
                      >
                        {guide.status === 'Published' ? 'Draft' : 'Publish'}
                      </button>
                      {confirmDeleteId === guide.id ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            onClick={() => {
                              deleteGuide(guide.id);
                              setConfirmDeleteId(null);
                              notify(`Removed guide "${guide.title}".`, 'info');
                            }}
                            className="px-1.5 py-0.5 rounded bg-[#B91C1C] text-white text-[10px] font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[10px] font-semibold text-[#64748B] cursor-pointer"
                          >
                            No
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(guide.id)}
                          className="p-1 text-[#B91C1C] hover:bg-[#FEE2E2] rounded cursor-pointer"
                          aria-label={`Delete ${guide.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MEDIA LIBRARY */}
        {cmsModule === 'media' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-[#CBD5E1] p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0E2247]">
                  <Upload className="w-4 h-4 text-[#1A438B]" />
                  Upload Image to Browser Storage (IndexedDB)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={mediaTitle}
                    onChange={(e) => setMediaTitle(e.target.value)}
                    placeholder="Title / alt text"
                    className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                  <select
                    value={mediaCat}
                    onChange={(e) => setMediaCat(e.target.value as MediaAsset['category'])}
                    className="px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  >
                    <option value="Packages">Packages</option>
                    <option value="Destinations">Destinations</option>
                    <option value="Banners">Banners</option>
                    <option value="Services">Services</option>
                  </select>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleMediaUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] disabled:opacity-50 cursor-pointer"
                >
                  {uploading ? 'Uploading...' : 'Choose Image File'}
                </button>
              </div>

              <form onSubmit={handleMediaUrlAdd} className="bg-white rounded-xl border border-[#CBD5E1] p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0E2247]">
                  <Link2 className="w-4 h-4 text-[#0E7490]" />
                  Register Image URL
                </div>
                <input
                  type="url"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#0E7490] hover:bg-[#0c6077] cursor-pointer"
                >
                  Add URL to Library
                </button>
              </form>
            </div>

            {/* Filter bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mediaSearch}
                  onChange={(e) => setMediaSearch(e.target.value)}
                  placeholder="Search media title, alt, or URL..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Packages', 'Destinations', 'Banners', 'Services'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setMediaCatFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      mediaCatFilter === cat
                        ? 'bg-[#0E2247] text-white'
                        : 'bg-white border border-[#CBD5E1] text-[#475569] hover:border-[#1A438B]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredMedia.map((asset) => {
                const inUse = usedMediaUrls.has(asset.url);
                const sourceLabel =
                  asset.source === 'upload'
                    ? 'Server Upload'
                    : asset.source === 'external'
                    ? 'External URL'
                    : 'Built-in';
                return (
                  <div key={asset.id} className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden flex flex-col">
                    <div className="aspect-[4/3] bg-[#E2E8F0] relative">
                      <SmartImage src={asset.url} alt={asset.alt} className="w-full h-full object-cover" />
                      <span
                        className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-white text-[9px] font-bold uppercase ${
                          asset.source === 'upload'
                            ? 'bg-[#15803D]/90'
                            : asset.source === 'external'
                            ? 'bg-[#0E7490]/90'
                            : 'bg-[#0E2247]/80'
                        }`}
                      >
                        {sourceLabel}
                      </span>
                    </div>
                    <div className="p-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0F172A] truncate">{asset.title}</div>
                        <div className="text-[10px] font-mono text-[#64748B] mt-0.5">
                          {asset.category} · {inUse ? 'In use' : 'Unused'}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          onClick={() => setEditingMedia(asset)}
                          className="p-1 rounded text-[#1A438B] hover:bg-[#EBF1FA] cursor-pointer"
                          title="Edit metadata"
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                        </button>
                        {!inUse &&
                          (confirmDeleteId === asset.id ? (
                            <button
                              onClick={() => {
                                deleteMediaAsset(asset.id);
                                setConfirmDeleteId(null);
                                notify('Unused media asset deleted.', 'info');
                              }}
                              className="px-1.5 py-0.5 rounded bg-[#B91C1C] text-white text-[10px] font-bold cursor-pointer"
                            >
                              Del
                            </button>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(asset.id)}
                              className="p-1 rounded text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                              title="Delete unused asset"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredMedia.length === 0 && (
                <div className="col-span-full py-10 text-center text-xs text-[#64748B] bg-white rounded-xl border border-[#CBD5E1]">
                  No media assets match your search or category filter.
                </div>
              )}
            </div>
          </div>
        )}

        {/* CUSTOMER INQUIRIES CRM */}
        {cmsModule === 'inquiries' && <InquiriesManagerPanel />}
      </div>

      {/* Quick Edit Drawer for Packages */}
      {drawerPkg && (
        <div className="fixed inset-0 z-40 flex justify-end animate-fade-in" onClick={() => setDrawerPkgId(null)}>
          <div className="fixed inset-0 bg-black/35" />
          <div
            className="relative w-full max-w-md bg-white h-full shadow-2xl border-l border-[#CBD5E1] flex flex-col z-10 animate-drawer-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#0E2247] truncate">{drawerPkg.title}</h2>
                <StatusLabel status={drawerPkg.status} />
              </div>
              <button
                onClick={() => setDrawerPkgId(null)}
                className="p-1.5 rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex border-b border-[#E2E8F0] px-4 gap-4 text-xs font-semibold">
              {(['overview', 'readiness', 'usage'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setDrawerTab(t)}
                  className={`py-2.5 border-b-2 capitalize cursor-pointer ${
                    drawerTab === t ? 'border-[#1A438B] text-[#1A438B]' : 'border-transparent text-[#64748B]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {drawerTab === 'overview' && (
                <>
                  <SmartImage src={drawerPkg.coverImage} alt={drawerPkg.title} className="w-full h-40 rounded-xl object-cover" />
                  <p className="text-[#334155] leading-relaxed">{drawerPkg.summary}</p>
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div>
                      <div className="text-[#64748B]">Duration</div>
                      <div className="font-bold text-[#0F172A]">{drawerPkg.days}D / {drawerPkg.nights}N</div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Price Mode</div>
                      <div className="font-bold text-[#0F172A]">
                        {drawerPkg.showPrice === false ? 'Quote Only' : `SAR ${drawerPkg.startingPriceSAR.toLocaleString()}`}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Itinerary Days</div>
                      <div className="font-bold text-[#0F172A]">{drawerPkg.itinerary.length} days</div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Updated</div>
                      <div className="font-mono text-[#0F172A]">{drawerPkg.updatedAt}</div>
                    </div>
                  </div>
                </>
              )}
              {drawerTab === 'readiness' && (
                <div className="space-y-2.5">
                  {getReadiness(drawerPkg).map((check) => (
                    <div key={check.label} className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                      {check.ok ? (
                        <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0" />
                      )}
                      <span className={check.ok ? 'text-[#0F172A] font-medium' : 'text-[#9A3412] font-semibold'}>
                        {check.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {drawerTab === 'usage' && (
                <div className="space-y-2.5 text-[#334155]">
                  <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="font-bold text-[#0F172A]">Homepage Featured Carousel</div>
                    <div className="text-[#64748B] mt-0.5">
                      {state.homepageSections.some(
                        (s) => s.key === 'popular_packages' && s.featuredPackageIds?.includes(drawerPkg.id)
                      )
                        ? 'Pinned in Popular Packages carousel order.'
                        : drawerPkg.featured
                        ? 'Marked featured (auto-included).'
                        : 'Not pinned to homepage rail.'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="font-bold text-[#0F172A]">Public URL Slug</div>
                    <div className="font-mono text-[#1A438B] mt-0.5">#/package-detail/{drawerPkg.slug}</div>
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-[#E2E8F0] flex gap-2">
              <button
                onClick={() => navigate('cms-package-editor', drawerPkg.id)}
                className="flex-1 py-2.5 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                Open Full Editor
              </button>
              <button
                onClick={() => navigate('package-detail', drawerPkg.slug)}
                className="px-3.5 py-2.5 rounded-lg text-xs font-semibold text-[#1A438B] bg-[#EBF1FA] cursor-pointer"
              >
                Live Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offer Edit Modal */}
      {editingOffer && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setEditingOffer(null)}
        >
          <div
            className="bg-white rounded-xl border border-[#CBD5E1] w-full max-w-lg p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0E2247]">Seasonal Offer</h2>
              <button onClick={() => setEditingOffer(null)} className="p-1 rounded hover:bg-[#F1F5F9] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <input
                type="text"
                value={editingOffer.title}
                onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })}
                placeholder="Offer title"
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
              <textarea
                rows={2}
                value={editingOffer.subtitle}
                onChange={(e) => setEditingOffer({ ...editingOffer, subtitle: e.target.value })}
                placeholder="Offer subtitle"
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editingOffer.priceHint}
                  onChange={(e) => setEditingOffer({ ...editingOffer, priceHint: e.target.value })}
                  placeholder="Price hint"
                  className="px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
                <input
                  type="text"
                  value={editingOffer.badge || ''}
                  onChange={(e) => setEditingOffer({ ...editingOffer, badge: e.target.value })}
                  placeholder="Badge text"
                  className="px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editingOffer.targetScreen}
                  onChange={(e) =>
                    setEditingOffer({ ...editingOffer, targetScreen: e.target.value as ScreenId, targetParam: undefined })
                  }
                  className="px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                >
                  <option value="packages">Packages Listing</option>
                  <option value="package-detail">Package Detail</option>
                  <option value="customized">Customized Holidays</option>
                  <option value="destination">Destination Detail</option>
                  <option value="service">Service Page</option>
                </select>
                <TargetParamPicker
                  targetScreen={editingOffer.targetScreen}
                  value={editingOffer.targetParam || ''}
                  onChange={(val) => setEditingOffer({ ...editingOffer, targetParam: val })}
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingOffer.image}
                  onChange={(e) => setEditingOffer({ ...editingOffer, image: e.target.value })}
                  placeholder="Image URL"
                  className="flex-1 px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono"
                />
                <button
                  onClick={() => setMediaPickerTarget('offer')}
                  className="px-3 py-2 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                >
                  Pick
                </button>
              </div>
              <select
                value={editingOffer.status}
                onChange={(e) => setEditingOffer({ ...editingOffer, status: e.target.value as PublishStatus })}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingOffer(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!editingOffer.title.trim()) {
                    notify('Offer title is required.', 'warning');
                    return;
                  }
                  const exists = state.offers.some((o) => o.id === editingOffer.id);
                  if (exists) {
                    updateOffer({ ...editingOffer, status: editingOffer.status === 'Published' ? 'Unpublished Changes' : editingOffer.status });
                  } else {
                    createOffer(editingOffer);
                  }
                  setEditingOffer(null);
                  notify('Offer saved to draft.');
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                Save Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Destination Guide Editor Modal */}
      {editingDest && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setEditingDest(null)}
        >
          <div
            className="bg-white rounded-xl border border-[#CBD5E1] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0E2247]">
                  {state.destinations.some((d) => d.id === editingDest.id) ? 'Edit Destination Guide' : 'New Destination Guide'}
                </h2>
                <p className="text-[11px] text-[#64748B]">Updates appear on the public destination page after publishing.</p>
              </div>
              <button onClick={() => setEditingDest(null)} className="p-1.5 rounded hover:bg-[#F1F5F9] cursor-pointer" aria-label="Close destination editor">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 pt-2 border-b border-[#E2E8F0] flex items-center gap-1 overflow-x-auto no-scrollbar">
              {([
                { id: 'basics', label: 'Basics' },
                { id: 'why', label: `Why Visit (${editingDest.whyVisit.length})` },
                { id: 'neighborhoods', label: `Neighborhoods (${editingDest.neighborhoods.length})` },
                { id: 'attractions', label: `Attractions & Exp (${editingDest.attractions.length + editingDest.experiences.length})` },
                { id: 'seasons', label: `Seasons & Info (${editingDest.seasons.length + editingDest.practicalInfo.length})` },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setDestTab(t.id)}
                  className={`px-3 py-2 text-xs font-semibold border-b-2 whitespace-nowrap cursor-pointer ${
                    destTab === t.id ? 'border-[#1A438B] text-[#1A438B]' : 'border-transparent text-[#64748B] hover:text-[#0E2247]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="p-5 overflow-y-auto space-y-3 text-xs flex-1">
              {destTab === 'basics' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">City / Destination Name</label>
                      <input
                        type="text"
                        value={editingDest.name}
                        onChange={(e) => setEditingDest({ ...editingDest, name: e.target.value })}
                        placeholder="e.g. Vienna"
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">URL Slug</label>
                      <input
                        type="text"
                        value={editingDest.slug}
                        onChange={(e) => setEditingDest({ ...editingDest, slug: e.target.value })}
                        placeholder="auto-generated from name"
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">Country</label>
                      <input
                        type="text"
                        value={editingDest.country}
                        onChange={(e) => setEditingDest({ ...editingDest, country: e.target.value })}
                        placeholder="e.g. Austria"
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">Region</label>
                      <select
                        value={editingDest.region}
                        onChange={(e) => setEditingDest({ ...editingDest, region: e.target.value as DestinationGuide['region'] })}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      >
                        <option value="Europe">Europe</option>
                        <option value="Middle East">Middle East</option>
                        <option value="Asia">Asia</option>
                        <option value="Caucasus">Caucasus</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#334155] mb-1">Tagline</label>
                    <input
                      type="text"
                      value={editingDest.tagline}
                      onChange={(e) => setEditingDest({ ...editingDest, tagline: e.target.value })}
                      placeholder="Short inspiring summary shown under the hero heading"
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#334155] mb-1">Overview</label>
                    <textarea
                      rows={3}
                      value={editingDest.overview}
                      onChange={(e) => setEditingDest({ ...editingDest, overview: e.target.value })}
                      placeholder="Describe why travelers visit, ideal pace, and highlights..."
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#334155] mb-1">Hero Image URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editingDest.heroImage}
                        onChange={(e) => setEditingDest({ ...editingDest, heroImage: e.target.value })}
                        placeholder="https://..."
                        className="flex-1 px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono"
                      />
                      <button
                        onClick={() => setMediaPickerTarget('destination')}
                        className="px-3 py-2 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                      >
                        Pick
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">Flight Time</label>
                      <input
                        type="text"
                        value={editingDest.flightDuration}
                        onChange={(e) => setEditingDest({ ...editingDest, flightDuration: e.target.value })}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">Best Months</label>
                      <input
                        type="text"
                        value={editingDest.bestMonths}
                        onChange={(e) => setEditingDest({ ...editingDest, bestMonths: e.target.value })}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">Time Zone</label>
                      <input
                        type="text"
                        value={editingDest.timeZone}
                        onChange={(e) => setEditingDest({ ...editingDest, timeZone: e.target.value })}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">Visa Summary</label>
                      <input
                        type="text"
                        value={editingDest.visaSummary}
                        onChange={(e) => setEditingDest({ ...editingDest, visaSummary: e.target.value })}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">Currency</label>
                      <input
                        type="text"
                        value={editingDest.currency}
                        onChange={(e) => setEditingDest({ ...editingDest, currency: e.target.value })}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#334155] mb-1">Language</label>
                      <input
                        type="text"
                        value={editingDest.language}
                        onChange={(e) => setEditingDest({ ...editingDest, language: e.target.value })}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <label className="inline-flex items-center gap-2 text-[#334155] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingDest.isTopCity}
                        onChange={(e) =>
                          setEditingDest({
                            ...editingDest,
                            isTopCity: e.target.checked,
                            topCityOrder: e.target.checked ? editingDest.topCityOrder || topCities.length + 1 : undefined,
                          })
                        }
                        className="accent-[#1A438B]"
                      />
                      Feature in Top 10 Cities Rail
                    </label>
                    <div>
                      <select
                        value={editingDest.status}
                        onChange={(e) => setEditingDest({ ...editingDest, status: e.target.value as PublishStatus })}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Published">Published</option>
                        <option value="Unpublished Changes">Unpublished Changes</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {destTab === 'why' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0E2247]">Why Visit Highlights</span>
                    <button
                      onClick={() =>
                        setEditingDest({
                          ...editingDest,
                          whyVisit: [...editingDest.whyVisit, { title: 'New Reason', description: '' }],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                  {editingDest.whyVisit.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...editingDest.whyVisit];
                            next[idx] = { ...item, title: e.target.value };
                            setEditingDest({ ...editingDest, whyVisit: next });
                          }}
                          placeholder="Reason title"
                          className="flex-1 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg font-bold"
                        />
                        <button
                          onClick={() =>
                            setEditingDest({
                              ...editingDest,
                              whyVisit: editingDest.whyVisit.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) => {
                          const next = [...editingDest.whyVisit];
                          next[idx] = { ...item, description: e.target.value };
                          setEditingDest({ ...editingDest, whyVisit: next });
                        }}
                        placeholder="Short explanation..."
                        className="w-full px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                      />
                    </div>
                  ))}
                  {editingDest.whyVisit.length === 0 && (
                    <div className="text-center py-6 text-[#64748B]">No highlights yet. Click Add to create one.</div>
                  )}
                </div>
              )}

              {destTab === 'neighborhoods' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0E2247]">Neighborhoods & Districts</span>
                    <button
                      onClick={() =>
                        setEditingDest({
                          ...editingDest,
                          neighborhoods: [
                            ...editingDest.neighborhoods,
                            { name: 'New District', vibe: '', bestFor: '', image: editingDest.heroImage },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                  {editingDest.neighborhoods.map((nb, idx) => (
                    <div key={idx} className="p-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={nb.name}
                          onChange={(e) => {
                            const next = [...editingDest.neighborhoods];
                            next[idx] = { ...nb, name: e.target.value };
                            setEditingDest({ ...editingDest, neighborhoods: next });
                          }}
                          placeholder="Neighborhood name"
                          className="flex-1 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg font-bold"
                        />
                        <button
                          onClick={() =>
                            setEditingDest({
                              ...editingDest,
                              neighborhoods: editingDest.neighborhoods.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={nb.vibe}
                          onChange={(e) => {
                            const next = [...editingDest.neighborhoods];
                            next[idx] = { ...nb, vibe: e.target.value };
                            setEditingDest({ ...editingDest, neighborhoods: next });
                          }}
                          placeholder="Vibe / atmosphere"
                          className="px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                        />
                        <input
                          type="text"
                          value={nb.bestFor}
                          onChange={(e) => {
                            const next = [...editingDest.neighborhoods];
                            next[idx] = { ...nb, bestFor: e.target.value };
                            setEditingDest({ ...editingDest, neighborhoods: next });
                          }}
                          placeholder="Best for (e.g. Families, Cafés)"
                          className="px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={nb.image}
                          onChange={(e) => {
                            const next = [...editingDest.neighborhoods];
                            next[idx] = { ...nb, image: e.target.value };
                            setEditingDest({ ...editingDest, neighborhoods: next });
                          }}
                          placeholder="Image URL"
                          className="flex-1 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg font-mono"
                        />
                        <button
                          onClick={() => setMediaPickerTarget({ type: 'neighborhood', idx })}
                          className="px-2.5 py-1.5 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                        >
                          Pick
                        </button>
                      </div>
                    </div>
                  ))}
                  {editingDest.neighborhoods.length === 0 && (
                    <div className="text-center py-6 text-[#64748B]">No neighborhoods added yet.</div>
                  )}
                </div>
              )}

              {destTab === 'attractions' && (
                <div className="space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0E2247]">Top Attractions</span>
                      <button
                        onClick={() =>
                          setEditingDest({
                            ...editingDest,
                            attractions: [
                              ...editingDest.attractions,
                              { name: 'New Attraction', district: '', duration: '2 hours', note: '', image: editingDest.heroImage },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                    {editingDest.attractions.map((att, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={att.name}
                            onChange={(e) => {
                              const next = [...editingDest.attractions];
                              next[idx] = { ...att, name: e.target.value };
                              setEditingDest({ ...editingDest, attractions: next });
                            }}
                            placeholder="Attraction name"
                            className="flex-1 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg font-bold"
                          />
                          <button
                            onClick={() =>
                              setEditingDest({
                                ...editingDest,
                                attractions: editingDest.attractions.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1.5 text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={att.district}
                            onChange={(e) => {
                              const next = [...editingDest.attractions];
                              next[idx] = { ...att, district: e.target.value };
                              setEditingDest({ ...editingDest, attractions: next });
                            }}
                            placeholder="District"
                            className="px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                          />
                          <input
                            type="text"
                            value={att.duration}
                            onChange={(e) => {
                              const next = [...editingDest.attractions];
                              next[idx] = { ...att, duration: e.target.value };
                              setEditingDest({ ...editingDest, attractions: next });
                            }}
                            placeholder="Typical duration"
                            className="px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                          />
                        </div>
                        <input
                          type="text"
                          value={att.note}
                          onChange={(e) => {
                            const next = [...editingDest.attractions];
                            next[idx] = { ...att, note: e.target.value };
                            setEditingDest({ ...editingDest, attractions: next });
                          }}
                          placeholder="Short advisor note"
                          className="w-full px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={att.image}
                            onChange={(e) => {
                              const next = [...editingDest.attractions];
                              next[idx] = { ...att, image: e.target.value };
                              setEditingDest({ ...editingDest, attractions: next });
                            }}
                            placeholder="Image URL"
                            className="flex-1 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg font-mono"
                          />
                          <button
                            onClick={() => setMediaPickerTarget({ type: 'attraction', idx })}
                            className="px-2.5 py-1.5 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                          >
                            Pick
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0E2247]">Signature Experiences</span>
                      <button
                        onClick={() =>
                          setEditingDest({
                            ...editingDest,
                            experiences: [...editingDest.experiences, { title: 'New Experience', summary: '', season: 'Year-round' }],
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                    {editingDest.experiences.map((exp, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={exp.title}
                            onChange={(e) => {
                              const next = [...editingDest.experiences];
                              next[idx] = { ...exp, title: e.target.value };
                              setEditingDest({ ...editingDest, experiences: next });
                            }}
                            placeholder="Experience title"
                            className="flex-1 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg font-bold"
                          />
                          <input
                            type="text"
                            value={exp.season}
                            onChange={(e) => {
                              const next = [...editingDest.experiences];
                              next[idx] = { ...exp, season: e.target.value };
                              setEditingDest({ ...editingDest, experiences: next });
                            }}
                            placeholder="Season"
                            className="w-32 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                          />
                          <button
                            onClick={() =>
                              setEditingDest({
                                ...editingDest,
                                experiences: editingDest.experiences.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1.5 text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={exp.summary}
                          onChange={(e) => {
                            const next = [...editingDest.experiences];
                            next[idx] = { ...exp, summary: e.target.value };
                            setEditingDest({ ...editingDest, experiences: next });
                          }}
                          placeholder="Short summary"
                          className="w-full px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {destTab === 'seasons' && (
                <div className="space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0E2247]">Seasons & Weather</span>
                      <button
                        onClick={() =>
                          setEditingDest({
                            ...editingDest,
                            seasons: [...editingDest.seasons, { season: 'Spring', months: 'Mar – May', weather: '', note: '' }],
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                    {editingDest.seasons.map((se, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={se.season}
                            onChange={(e) => {
                              const next = [...editingDest.seasons];
                              next[idx] = { ...se, season: e.target.value };
                              setEditingDest({ ...editingDest, seasons: next });
                            }}
                            placeholder="Season"
                            className="flex-1 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg font-bold"
                          />
                          <input
                            type="text"
                            value={se.months}
                            onChange={(e) => {
                              const next = [...editingDest.seasons];
                              next[idx] = { ...se, months: e.target.value };
                              setEditingDest({ ...editingDest, seasons: next });
                            }}
                            placeholder="Months"
                            className="flex-1 px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                          />
                          <button
                            onClick={() =>
                              setEditingDest({
                                ...editingDest,
                                seasons: editingDest.seasons.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1.5 text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={se.weather}
                            onChange={(e) => {
                              const next = [...editingDest.seasons];
                              next[idx] = { ...se, weather: e.target.value };
                              setEditingDest({ ...editingDest, seasons: next });
                            }}
                            placeholder="Typical weather"
                            className="px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                          />
                          <input
                            type="text"
                            value={se.note}
                            onChange={(e) => {
                              const next = [...editingDest.seasons];
                              next[idx] = { ...se, note: e.target.value };
                              setEditingDest({ ...editingDest, seasons: next });
                            }}
                            placeholder="Crowd / packing note"
                            className="px-3 py-1.5 bg-white border border-[#CBD5E1] rounded-lg"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0E2247]">Practical Travel Info</span>
                      <button
                        onClick={() =>
                          setEditingDest({
                            ...editingDest,
                            practicalInfo: [...editingDest.practicalInfo, { label: 'Power Plugs', value: '' }],
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                    {editingDest.practicalInfo.map((pi, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          value={pi.label}
                          onChange={(e) => {
                            const next = [...editingDest.practicalInfo];
                            next[idx] = { ...pi, label: e.target.value };
                            setEditingDest({ ...editingDest, practicalInfo: next });
                          }}
                          placeholder="Label"
                          className="w-40 px-3 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-bold"
                        />
                        <input
                          type="text"
                          value={pi.value}
                          onChange={(e) => {
                            const next = [...editingDest.practicalInfo];
                            next[idx] = { ...pi, value: e.target.value };
                            setEditingDest({ ...editingDest, practicalInfo: next });
                          }}
                          placeholder="Value"
                          className="flex-1 px-3 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                        />
                        <button
                          onClick={() =>
                            setEditingDest({
                              ...editingDest,
                              practicalInfo: editingDest.practicalInfo.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="px-5 py-3.5 border-t border-[#E2E8F0] flex justify-end gap-2">
              <button
                onClick={() => setEditingDest(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const name = editingDest.name.trim();
                  if (!name || !editingDest.country.trim()) {
                    notify('Destination name and country are required.', 'warning');
                    return;
                  }
                  const slug =
                    editingDest.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
                    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                  const exists = state.destinations.some((d) => d.id === editingDest.id);
                  const payload: DestinationGuide = {
                    ...editingDest,
                    name,
                    slug,
                    country: editingDest.country.trim(),
                    updatedAt: new Date().toISOString().slice(0, 10),
                    status: exists && editingDest.status === 'Published' ? 'Unpublished Changes' : editingDest.status,
                  };
                  if (exists) {
                    updateDestination(payload);
                  } else {
                    createDestination(payload);
                  }
                  setEditingDest(null);
                  notify(`Destination "${name}" saved to draft.`);
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                Save Destination
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Travel Guide Article Editor Modal */}
      {editingGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setEditingGuide(null)}
        >
          <div
            className="bg-white rounded-xl border border-[#CBD5E1] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0E2247]">
                  {state.guides.some((g) => g.id === editingGuide.id) ? 'Edit Travel Guide Article' : 'New Travel Guide Article'}
                </h2>
                <p className="text-[11px] text-[#64748B]">Separate paragraphs with a blank line for clean reading in the article modal.</p>
              </div>
              <button onClick={() => setEditingGuide(null)} className="p-1.5 rounded hover:bg-[#F1F5F9] cursor-pointer" aria-label="Close guide editor">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 text-xs flex-1">
              <div>
                <label className="block font-semibold text-[#334155] mb-1">Article Title</label>
                <input
                  type="text"
                  value={editingGuide.title}
                  onChange={(e) => setEditingGuide({ ...editingGuide, title: e.target.value })}
                  placeholder="e.g. Best Time to Visit Switzerland With Kids"
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#334155] mb-1">Category</label>
                  <input
                    type="text"
                    value={editingGuide.category}
                    onChange={(e) => setEditingGuide({ ...editingGuide, category: e.target.value })}
                    placeholder="Planning Tips"
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#334155] mb-1">Read Time</label>
                  <input
                    type="text"
                    value={editingGuide.readTime}
                    onChange={(e) => setEditingGuide({ ...editingGuide, readTime: e.target.value })}
                    placeholder="4 min read"
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#334155] mb-1">Related Destination</label>
                  <select
                    value={editingGuide.relatedDestinationSlug || ''}
                    onChange={(e) => setEditingGuide({ ...editingGuide, relatedDestinationSlug: e.target.value || undefined })}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  >
                    <option value="">None</option>
                    {state.destinations.map((d) => (
                      <option key={d.id} value={d.slug}>
                        {d.name}, {d.country}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#334155] mb-1">Short Summary</label>
                <textarea
                  rows={2}
                  value={editingGuide.summary}
                  onChange={(e) => setEditingGuide({ ...editingGuide, summary: e.target.value })}
                  placeholder="Brief teaser shown on the homepage Travel Guides card..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#334155] mb-1">Article Body</label>
                <textarea
                  rows={8}
                  value={editingGuide.body || ''}
                  onChange={(e) => setEditingGuide({ ...editingGuide, body: e.target.value })}
                  placeholder="Write the full guide article here. Press Enter twice between paragraphs."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg leading-relaxed"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#334155] mb-1">Cover Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingGuide.image}
                      onChange={(e) => setEditingGuide({ ...editingGuide, image: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono"
                    />
                    <button
                      onClick={() => setMediaPickerTarget('guide')}
                      className="px-3 py-2 rounded-lg bg-[#EBF1FA] text-[#1A438B] font-bold cursor-pointer"
                    >
                      Pick
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-[#334155] mb-1">Status</label>
                  <select
                    value={editingGuide.status}
                    onChange={(e) => setEditingGuide({ ...editingGuide, status: e.target.value as PublishStatus })}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Unpublished Changes">Unpublished Changes</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-[#E2E8F0] flex justify-end gap-2">
              <button
                onClick={() => setEditingGuide(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!editingGuide.title.trim()) {
                    notify('Article title is required.', 'warning');
                    return;
                  }
                  const exists = state.guides.some((g) => g.id === editingGuide.id);
                  const payload: TravelGuidePost = {
                    ...editingGuide,
                    title: editingGuide.title.trim(),
                    updatedAt: new Date().toISOString().slice(0, 10),
                    status: exists && editingGuide.status === 'Published' ? 'Unpublished Changes' : editingGuide.status,
                  };
                  if (exists) {
                    updateGuide(payload);
                  } else {
                    createGuide(payload);
                  }
                  setEditingGuide(null);
                  notify('Travel guide saved to draft.');
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                Save Article
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Media Asset Metadata Modal */}
      {editingMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setEditingMedia(null)}
        >
          <div
            className="bg-white rounded-xl border border-[#CBD5E1] w-full max-w-md p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0E2247]">Edit Media Metadata</h2>
              <button onClick={() => setEditingMedia(null)} className="p-1 rounded hover:bg-[#F1F5F9] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <SmartImage src={editingMedia.url} alt={editingMedia.alt} className="w-full h-40 rounded-lg object-cover bg-[#E2E8F0]" />
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#334155] mb-1">Title</label>
                <input
                  type="text"
                  value={editingMedia.title}
                  onChange={(e) => setEditingMedia({ ...editingMedia, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#334155] mb-1">Alt Text</label>
                <input
                  type="text"
                  value={editingMedia.alt}
                  onChange={(e) => setEditingMedia({ ...editingMedia, alt: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#334155] mb-1">Category</label>
                <select
                  value={editingMedia.category}
                  onChange={(e) => setEditingMedia({ ...editingMedia, category: e.target.value as MediaAsset['category'] })}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                >
                  <option value="Packages">Packages</option>
                  <option value="Destinations">Destinations</option>
                  <option value="Banners">Banners</option>
                  <option value="Services">Services</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingMedia(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateMediaAsset(editingMedia);
                  setEditingMedia(null);
                  notify('Media metadata updated in draft.');
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
              >
                Save Metadata
              </button>
            </div>
          </div>
        </div>
      )}

      <MediaLibraryModal
        open={mediaPickerTarget !== null}
        onClose={() => setMediaPickerTarget(null)}
        currentUrl={
          mediaPickerTarget === 'offer'
            ? editingOffer?.image
            : mediaPickerTarget === 'destination'
            ? editingDest?.heroImage
            : mediaPickerTarget === 'guide'
            ? editingGuide?.image
            : mediaPickerTarget && typeof mediaPickerTarget === 'object' && mediaPickerTarget.type === 'neighborhood'
            ? editingDest?.neighborhoods[mediaPickerTarget.idx]?.image
            : mediaPickerTarget && typeof mediaPickerTarget === 'object' && mediaPickerTarget.type === 'attraction'
            ? editingDest?.attractions[mediaPickerTarget.idx]?.image
            : undefined
        }
        onSelect={(url) => {
          if (mediaPickerTarget === 'offer' && editingOffer) {
            setEditingOffer({ ...editingOffer, image: url });
          } else if (mediaPickerTarget === 'destination' && editingDest) {
            setEditingDest({ ...editingDest, heroImage: url });
          } else if (mediaPickerTarget === 'guide' && editingGuide) {
            setEditingGuide({ ...editingGuide, image: url });
          } else if (mediaPickerTarget && typeof mediaPickerTarget === 'object' && editingDest) {
            if (mediaPickerTarget.type === 'neighborhood') {
              const next = [...editingDest.neighborhoods];
              if (next[mediaPickerTarget.idx]) next[mediaPickerTarget.idx] = { ...next[mediaPickerTarget.idx], image: url };
              setEditingDest({ ...editingDest, neighborhoods: next });
            } else if (mediaPickerTarget.type === 'attraction') {
              const next = [...editingDest.attractions];
              if (next[mediaPickerTarget.idx]) next[mediaPickerTarget.idx] = { ...next[mediaPickerTarget.idx], image: url };
              setEditingDest({ ...editingDest, attractions: next });
            }
          }
          setMediaPickerTarget(null);
        }}
      />
    </div>
  );
}
