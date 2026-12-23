import { useMemo, useState } from 'react';
import {
  Plus,
  LayoutTemplate,
  Images,
  Globe,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RotateCcw,
  ArrowRight,
  Luggage,
  Ship,
  PlaneTakeoff,
  Inbox,
  Clock,
  Tag,
  BookOpen,
  History,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StatusLabel } from '../../components/StatusText';
import { SmartImage } from '../../components/SmartImage';
import { PublishStatus } from '../../types';

interface AttentionItem {
  id: string;
  label: string;
  category: string;
  status: PublishStatus;
  detail: string;
  onOpen: () => void;
}

export function CmsDashboardScreen() {
  const {
    state,
    publishHistory,
    hasUnpublishedChanges,
    pendingChangesCount,
    lastSavedAt,
    storageError,
    navigate,
    setCmsModule,
    publishAllChanges,
    discardDraftChanges,
  } = useStore();
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const holidayPackages = useMemo(() => state.packages.filter((p) => !p.isCruise), [state.packages]);
  const publishedHolidays = useMemo(
    () => holidayPackages.filter((p) => p.status === 'Published').length,
    [holidayPackages]
  );
  const cruises = useMemo(() => state.packages.filter((p) => p.isCruise), [state.packages]);
  const publishedCruises = useMemo(() => cruises.filter((p) => p.status === 'Published').length, [cruises]);
  const topCitiesCount = useMemo(() => state.destinations.filter((d) => d.isTopCity).length, [state.destinations]);
  const visibleSections = useMemo(
    () => state.homepageSections.filter((s) => s.visible).length,
    [state.homepageSections]
  );

  const attentionItems = useMemo<AttentionItem[]>(() => {
    const items: AttentionItem[] = [];
    state.packages.forEach((p) => {
      if (p.status === 'Draft' || p.status === 'Unpublished Changes') {
        items.push({
          id: `pkg-${p.id}`,
          label: p.title,
          category: p.isCruise ? 'Cruise' : 'Package',
          status: p.status,
          detail: p.missingFields?.length ? `Needs: ${p.missingFields[0]}` : `${p.days}D/${p.nights}N · ${p.country}`,
          onOpen: () => navigate('cms-package-editor', p.id),
        });
      }
    });
    state.campaigns.forEach((c) => {
      if (c.status === 'Draft' || c.status === 'Unpublished Changes') {
        items.push({
          id: `camp-${c.id}`,
          label: c.name,
          category: 'Hero Banner',
          status: c.status,
          detail: c.enabled ? 'Enabled in rotation' : 'Disabled in rotation',
          onOpen: () => navigate('cms-hero'),
        });
      }
    });
    state.services.forEach((s) => {
      if (s.status === 'Draft' || s.status === 'Unpublished Changes') {
        items.push({
          id: `srv-${s.id}`,
          label: s.name,
          category: 'Service Page',
          status: s.status,
          detail: s.pageActive ? 'Dedicated page active' : 'Page paused',
          onOpen: () => navigate('cms-page-editor', s.id),
        });
      }
    });
    state.destinations.forEach((d) => {
      if (d.status === 'Draft' || d.status === 'Unpublished Changes') {
        items.push({
          id: `dst-${d.id}`,
          label: d.name,
          category: 'Destination',
          status: d.status,
          detail: d.region,
          onOpen: () => {
            setCmsModule('destinations');
            navigate('cms-content', 'destinations');
          },
        });
      }
    });
    state.offers.forEach((o) => {
      if (o.status === 'Draft' || o.status === 'Unpublished Changes') {
        items.push({
          id: `off-${o.id}`,
          label: o.title,
          category: 'Offer',
          status: o.status,
          detail: o.priceHint,
          onOpen: () => {
            setCmsModule('offers');
            navigate('cms-content', 'offers');
          },
        });
      }
    });
    state.guides.forEach((g) => {
      if (g.status === 'Draft' || g.status === 'Unpublished Changes') {
        items.push({
          id: `gd-${g.id}`,
          label: g.title,
          category: 'Travel Guide',
          status: g.status,
          detail: g.category,
          onOpen: () => {
            setCmsModule('guides');
            navigate('cms-content', 'guides');
          },
        });
      }
    });
    const dirtySections = state.homepageSections.filter((s) => s.status === 'Unpublished Changes');
    if (dirtySections.length > 0) {
      items.push({
        id: 'sec-batch',
        label: `${dirtySections.length} homepage section${dirtySections.length > 1 ? 's' : ''} updated`,
        category: 'Homepage',
        status: 'Unpublished Changes',
        detail: dirtySections.slice(0, 2).map((s) => s.title).join(', '),
        onOpen: () => navigate('cms-homepage'),
      });
    }
    return items;
  }, [state, navigate, setCmsModule]);

  const recentContent = useMemo(() => {
    const combined = [
      ...state.packages.map((p) => ({
        id: p.id,
        title: p.title,
        type: p.isCruise ? 'Cruise Voyage' : 'Holiday Package',
        status: p.status,
        updatedAt: p.updatedAt,
        meta: `${p.days}D/${p.nights}N`,
        onOpen: () => navigate('cms-package-editor', p.id),
      })),
      ...state.services.map((s) => ({
        id: s.id,
        title: s.name,
        type: 'Travel Service',
        status: s.status,
        updatedAt: s.updatedAt,
        meta: s.pageActive ? 'Active page' : 'Paused',
        onOpen: () => navigate('cms-page-editor', s.id),
      })),
      ...state.campaigns.map((c) => ({
        id: c.id,
        title: c.name,
        type: 'Hero Banner',
        status: c.status,
        updatedAt: c.updatedAt,
        meta: c.mode === 'artwork' ? 'Full artwork' : 'Editable text',
        onOpen: () => navigate('cms-hero'),
      })),
    ];
    return combined.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8);
  }, [state, navigate]);

  const overviewRows = [
    {
      label: 'Holiday Packages',
      icon: Luggage,
      summary: `${publishedHolidays} published · ${holidayPackages.length} total`,
      status: holidayPackages.some((p) => p.status === 'Unpublished Changes') ? 'Unpublished Changes' : 'Published',
      onOpen: () => {
        setCmsModule('packages');
        navigate('cms-content', 'packages');
      },
    },
    {
      label: 'Cruise Voyages',
      icon: Ship,
      summary: `${publishedCruises} published · ${cruises.length} total`,
      status: cruises.some((c) => c.status === 'Unpublished Changes') ? 'Unpublished Changes' : 'Published',
      onOpen: () => {
        setCmsModule('cruises');
        navigate('cms-content', 'cruises');
      },
    },
    {
      label: 'Travel Services',
      icon: PlaneTakeoff,
      summary: `${state.services.filter((s) => s.pageActive).length} active pages · ${state.services.filter((s) => s.showInHeader).length} in header`,
      status: state.services.some((s) => s.status === 'Unpublished Changes') ? 'Unpublished Changes' : 'Published',
      onOpen: () => {
        setCmsModule('services');
        navigate('cms-content', 'services');
      },
    },
    {
      label: 'Destinations & Top Cities',
      icon: Globe,
      summary: `${state.destinations.length} destinations · ${topCitiesCount} Top Cities`,
      status: state.destinations.some((d) => d.status === 'Unpublished Changes') ? 'Unpublished Changes' : 'Published',
      onOpen: () => {
        setCmsModule('top-cities');
        navigate('cms-content', 'top-cities');
      },
    },
    {
      label: 'Seasonal Offers',
      icon: Tag,
      summary: `${state.offers.filter((o) => o.status === 'Published').length} live · ${state.offers.length} total`,
      status: state.offers.some((o) => o.status === 'Unpublished Changes') ? 'Unpublished Changes' : 'Published',
      onOpen: () => {
        setCmsModule('offers');
        navigate('cms-content', 'offers');
      },
    },
    {
      label: 'Travel Guides',
      icon: BookOpen,
      summary: `${state.guides.filter((g) => g.status === 'Published').length} live · ${state.guides.length} total`,
      status: state.guides.some((g) => g.status === 'Unpublished Changes') ? 'Unpublished Changes' : 'Published',
      onOpen: () => {
        setCmsModule('guides');
        navigate('cms-content', 'guides');
      },
    },
  ];

  const handleDiscard = () => {
    discardDraftChanges();
    setConfirmDiscard(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] pb-12">
      {/* Header Bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#CBD5E1] px-4 sm:px-6 py-4">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0E2247] tracking-tight">CMS Dashboard</h1>
            <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
              Manage public travel content, draft changes safely, and publish updates when ready.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {hasUnpublishedChanges && !confirmDiscard && (
              <button
                onClick={() => setConfirmDiscard(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#475569] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Discard Draft
              </button>
            )}
            {confirmDiscard && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FFF4EB] border border-[#F58A27]/40 text-xs">
                <span className="font-semibold text-[#9A3412]">Revert all draft edits?</span>
                <button
                  onClick={handleDiscard}
                  className="px-2.5 py-1 rounded bg-[#B45309] text-white font-bold hover:bg-[#92400E] cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setConfirmDiscard(false)}
                  className="px-2 py-1 rounded text-[#475569] hover:bg-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
            <button
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#1A438B] bg-[#EBF1FA] hover:bg-[#DCE7F7] cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Site
            </button>
            <button
              onClick={publishAllChanges}
              disabled={!hasUnpublishedChanges}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#F58A27] hover:bg-[#E07616] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Publish Changes{pendingChangesCount > 0 ? ` (${pendingChangesCount})` : ''}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {storageError && (
          <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B] flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{storageError}</span>
          </div>
        )}
        {/* Draft vs Published Status Strip */}
        <div
          className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
            hasUnpublishedChanges
              ? 'bg-[#FFF4EB] border-[#F58A27]/35 text-[#7C2D12]'
              : 'bg-white border-[#CBD5E1] text-[#334155]'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {hasUnpublishedChanges ? (
              <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
            )}
            <span>
              {hasUnpublishedChanges ? (
                <>
                  <strong>Unpublished draft changes ({pendingChangesCount})</strong> — Public visitors currently see the
                  last published snapshot. Review your edits and click <strong>Publish Changes</strong> to go live.
                </>
              ) : (
                <>
                  <strong>Live website is in sync</strong> — Draft workspace matches the published storefront.
                </>
              )}
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono tabular-nums opacity-85 shrink-0">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Published: {state.settings.lastPublishedAt}
            </span>
            <span className="hidden md:inline">Draft saved: {lastSavedAt.slice(0, 16).replace('T', ' ')}</span>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Holiday Packages</div>
            <div className="text-2xl font-extrabold text-[#0E2247] font-mono tabular-nums mt-1.5">
              {holidayPackages.length}
            </div>
            <div className="text-xs text-[#15803D] font-medium mt-1">{publishedHolidays} published live</div>
          </div>
          <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Cruise Voyages</div>
            <div className="text-2xl font-extrabold text-[#0E2247] font-mono tabular-nums mt-1.5">
              {cruises.length}
            </div>
            <div className="text-xs text-[#0E7490] font-medium mt-1">{publishedCruises} published live</div>
          </div>
          <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Destinations</div>
            <div className="text-2xl font-extrabold text-[#0E2247] font-mono tabular-nums mt-1.5">
              {state.destinations.length}
            </div>
            <div className="text-xs text-[#475569] font-medium mt-1">{topCitiesCount} in Top Cities</div>
          </div>
          <div className="bg-white rounded-xl border border-[#CBD5E1] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Homepage Sections</div>
            <div className="text-2xl font-extrabold text-[#0E2247] font-mono tabular-nums mt-1.5">
              {visibleSections}/{state.homepageSections.length}
            </div>
            <div className="text-xs text-[#475569] font-medium mt-1">Visible on A01</div>
          </div>
          <div className="bg-white rounded-xl border border-[#CBD5E1] p-4 col-span-2 lg:col-span-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Pending Changes</div>
            <div
              className={`text-2xl font-extrabold font-mono tabular-nums mt-1.5 ${
                pendingChangesCount > 0 ? 'text-[#B45309]' : 'text-[#15803D]'
              }`}
            >
              {pendingChangesCount}
            </div>
            <div className="text-xs text-[#475569] font-medium mt-1">
              {state.inquiries.length} inquiries logged
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => {
              setCmsModule('packages');
              navigate('cms-content', 'new');
            }}
            className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#1A438B] text-white hover:bg-[#0E2247] transition-colors cursor-pointer text-left"
          >
            <div>
              <div className="text-sm font-bold">Create New Package</div>
              <div className="text-[11px] text-white/75 mt-0.5">Starts a new draft itinerary</div>
            </div>
            <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Plus className="w-4 h-4" />
            </span>
          </button>
          <button
            onClick={() => navigate('cms-homepage')}
            className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#1A438B] transition-colors cursor-pointer text-left"
          >
            <div>
              <div className="text-sm font-bold text-[#0E2247]">Manage Homepage</div>
              <div className="text-[11px] text-[#64748B] mt-0.5">Order & toggle {state.homepageSections.length} sections</div>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#EBF1FA] text-[#1A438B] flex items-center justify-center shrink-0">
              <LayoutTemplate className="w-4 h-4" />
            </span>
          </button>
          <button
            onClick={() => navigate('cms-hero')}
            className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#1A438B] transition-colors cursor-pointer text-left"
          >
            <div>
              <div className="text-sm font-bold text-[#0E2247]">Hero Banners</div>
              <div className="text-[11px] text-[#64748B] mt-0.5">{state.campaigns.filter((c) => c.enabled).length} enabled slides</div>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#FFF4EB] text-[#B45309] flex items-center justify-center shrink-0">
              <Images className="w-4 h-4" />
            </span>
          </button>
          <button
            onClick={() => navigate('cms-settings', 'navigation')}
            className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#1A438B] transition-colors cursor-pointer text-left"
          >
            <div>
              <div className="text-sm font-bold text-[#0E2247]">Navigation & Settings</div>
              <div className="text-[11px] text-[#64748B] mt-0.5">Menus, SEO & contact details</div>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#E0F2FE] text-[#0E7490] flex items-center justify-center shrink-0">
              <Globe className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Needs Attention Queue */}
          <section className="xl:col-span-5 bg-white rounded-xl border border-[#CBD5E1] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0E2247]">Needs Attention</h2>
                <p className="text-xs text-[#64748B]">Drafts and records waiting to be published.</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#334155] text-[11px] font-bold font-mono tabular-nums">
                {attentionItems.length}
              </span>
            </div>
            {attentionItems.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle2 className="w-8 h-8 text-[#15803D] mx-auto mb-2" />
                <div className="text-sm font-bold text-[#0F172A]">Everything is published</div>
                <p className="text-xs text-[#64748B] mt-1">No drafts or unpublished edits are currently queued.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] max-h-[380px] overflow-y-auto">
                {attentionItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={item.onOpen}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#0F172A] truncate">{item.label}</span>
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-[#64748B] shrink-0">
                          {item.category}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5 truncate">{item.detail}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusLabel status={item.status} />
                      <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Website Management Overview Matrix */}
          <section className="xl:col-span-7 bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0E2247]">Website Management Overview</h2>
              <p className="text-xs text-[#64748B]">Jump directly into any content module.</p>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {overviewRows.map((row) => {
                const Icon = row.icon;
                return (
                  <button
                    key={row.label}
                    onClick={row.onOpen}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#EBF1FA] text-[#1A438B] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] truncate">{row.label}</div>
                        <div className="text-xs text-[#64748B] truncate">{row.summary}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StatusLabel status={row.status} />
                      <ArrowRight className="w-4 h-4 text-[#94A3B8]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Seasonal Campaigns Strip */}
        <section className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#0E2247]">Seasonal Hero Campaigns</h2>
              <p className="text-xs text-[#64748B]">Carousel rotation order and banner modes on the homepage.</p>
            </div>
            <button
              onClick={() => navigate('cms-hero')}
              className="text-xs font-bold text-[#1A438B] hover:underline cursor-pointer"
            >
              Manage Banners
            </button>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...state.campaigns]
              .sort((a, b) => a.priority - b.priority)
              .map((camp) => (
                <button
                  key={camp.id}
                  onClick={() => navigate('cms-hero')}
                  className="text-left rounded-xl border border-[#CBD5E1] overflow-hidden hover:border-[#1A438B] transition-colors cursor-pointer bg-[#F8FAFC]"
                >
                  <div className="relative h-28 bg-[#0E2247]">
                    <SmartImage src={camp.image} alt={camp.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E2247]/80 via-[#0E2247]/20 to-transparent" />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/55 text-white text-[10px] font-bold font-mono">
                      #{camp.priority} · {camp.mode === 'artwork' ? 'Artwork' : 'Editable'}
                    </div>
                    <div className="absolute bottom-2 left-2.5 right-2.5 text-white text-xs font-bold truncate">
                      {camp.name}
                    </div>
                  </div>
                  <div className="px-3 py-2.5 flex items-center justify-between gap-2 bg-white">
                    <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
                      {camp.startDate} → {camp.endDate}
                    </span>
                    <StatusLabel status={camp.enabled ? camp.status : 'Disabled'} />
                  </div>
                </button>
              ))}
          </div>
        </section>

        {/* Recent Content Activity */}
        <section className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-bold text-[#0E2247]">Recent Content Updates</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-2.5">Title</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Details</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {recentContent.map((row) => (
                  <tr
                    key={`${row.type}-${row.id}`}
                    onClick={row.onOpen}
                    className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3 font-semibold text-[#0F172A]">{row.title}</td>
                    <td className="px-4 py-3 text-xs text-[#475569]">{row.type}</td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">{row.meta}</td>
                    <td className="px-4 py-3">
                      <StatusLabel status={row.status} />
                    </td>
                    <td className="px-5 py-3 text-right text-xs font-mono tabular-nums text-[#64748B]">
                      {row.updatedAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Publish History */}
        <section className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#0E2247] flex items-center gap-2">
                <History className="w-4 h-4 text-[#1A438B]" />
                Publish History
              </h2>
              <p className="text-xs text-[#64748B]">Snapshots pushed to the public storefront in this browser (IndexedDB).</p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#64748B]">{publishHistory.length} event(s)</span>
          </div>
          {publishHistory.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#64748B]">No publish events recorded yet.</div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] max-h-[260px] overflow-y-auto">
              {publishHistory.slice(0, 8).map((entry) => (
                <div key={entry.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F172A]">{entry.summary}</div>
                    <div className="text-[11px] text-[#64748B]">
                      By {entry.actor} · {entry.packageCount} live packages · {entry.destinationCount} live destinations
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-[11px] text-[#475569] shrink-0">
                    {entry.publishedAt}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Customer Inquiries Summary (linked to full CRM manager) */}
        <section className="bg-white rounded-xl border border-[#CBD5E1] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0E2247] flex items-center gap-2">
                <Inbox className="w-4 h-4 text-[#0E7490]" />
                Customer Inquiries CRM
              </h2>
              <p className="text-xs text-[#64748B]">
                Recent quote, customized holiday, and callback requests stored locally in this browser (demo mode).
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono tabular-nums text-[#475569]">
                {state.inquiries.filter((i) => !i.status || i.status === 'New').length} new · {state.inquiries.length} total
              </span>
              <button
                onClick={() => {
                  setCmsModule('inquiries');
                  navigate('cms-content', 'inquiries');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EBF1FA] hover:bg-[#DCE7F7] text-[#1A438B] text-xs font-bold cursor-pointer"
              >
                Manage Inquiries
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {state.inquiries.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              No inquiries submitted yet. Requests sent from package, custom trip, or callback forms appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-5 py-2.5">ID</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Subject</th>
                    <th className="px-4 py-2.5">Traveler</th>
                    <th className="px-4 py-2.5">Contact</th>
                    <th className="px-4 py-2.5">Trip</th>
                    <th className="px-4 py-2.5">Notes</th>
                    <th className="px-5 py-2.5 text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {state.inquiries.map((inq) => (
                    <tr key={inq.id} className="align-top hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3 font-mono font-semibold text-[#1A438B] whitespace-nowrap">{inq.id}</td>
                      <td className="px-4 py-3 capitalize font-semibold text-[#334155] whitespace-nowrap">{inq.type}</td>
                      <td className="px-4 py-3 font-semibold text-[#0F172A] max-w-[200px]">{inq.subject}</td>
                      <td className="px-4 py-3 text-[#334155] whitespace-nowrap">{inq.fullName}</td>
                      <td className="px-4 py-3 text-[#475569]">
                        <div>{inq.email}</div>
                        <div className="font-mono text-[11px] text-[#64748B]">{inq.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-[#475569] whitespace-nowrap">
                        <div>{inq.travelers} pax</div>
                        <div className="font-mono text-[11px] text-[#64748B]">{inq.travelDate || 'Flexible'}</div>
                      </td>
                      <td className="px-4 py-3 text-[#64748B] max-w-[240px]">{inq.notes || '—'}</td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-[#64748B] whitespace-nowrap">
                        {inq.createdAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
