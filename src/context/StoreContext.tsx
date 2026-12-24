import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  CmsState,
  ScreenId,
  HolidayPackage,
  HeroCampaign,
  HomepageSection,
  TravelServicePage,
  NavMenuItem,
  SiteSettings,
  InquiryRecord,
  InquiryStatus,
  CmsModuleId,
  DestinationGuide,
  MediaAsset,
  SeasonalOffer,
  TravelGuidePost,
  PersistedWorkspaceEnvelope,
  PublishLogEntry,
} from '../types';
import { INITIAL_STATE } from '../data/seed';
import { isDemoModeEnabled } from '../config/appConfig';
import { indexedDbRepository } from '../repositories/IndexedDbRepository';
import { buildInitialEnvelope } from '../repositories/workspaceMerge';
import {
  deleteMediaBlob,
  extractMediaBlobId,
  isIndexedDbMediaRef,
  saveMediaBlob,
} from '../repositories/mediaBlobStore';
import { compressImageFileToBlob } from '../utils/imageCompression';
import { deepClone, formatIsoDate, makeEntityId } from '../utils/urlAndText';

interface NavigationState {
  screen: ScreenId;
  param?: string;
}

interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

const VALID_MODULES: CmsModuleId[] = [
  'packages',
  'cruises',
  'services',
  'destinations',
  'top-cities',
  'offers',
  'collections',
  'guides',
  'media',
  'inquiries',
];

const VALID_SCREENS: ScreenId[] = [
  'home',
  'packages',
  'package-detail',
  'service',
  'customized',
  'destinations',
  'destination',
  'cms-dashboard',
  'cms-homepage',
  'cms-hero',
  'cms-content',
  'cms-package-editor',
  'cms-page-editor',
  'cms-settings',
];

function parseHash(): NavigationState {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (hash) {
    const [screen, param] = hash.split('/');
    if (VALID_SCREENS.includes(screen as ScreenId)) {
      return { screen: screen as ScreenId, param: param ? decodeURIComponent(param) : undefined };
    }
  }
  // Support PWA app-shortcut deep links (?screen=packages&param=...)
  const params = new URLSearchParams(window.location.search);
  const qsScreen = params.get('screen');
  if (qsScreen && VALID_SCREENS.includes(qsScreen as ScreenId)) {
    const qsParam = params.get('param') || undefined;
    return { screen: qsScreen as ScreenId, param: qsParam };
  }
  return { screen: 'home' };
}

interface StoreContextValue {
  /** Editable CMS draft snapshot — used by all CMS workspaces (C01–C07). */
  state: CmsState;
  /** Published live snapshot — used exclusively by public screens (A01–A07). */
  publicState: CmsState;
  /** Publish history log persisted locally in IndexedDB. */
  publishHistory: PublishLogEntry[];
  /** True once IndexedDB hydration has completed (or failed gracefully). */
  hydrated: boolean;
  /** True when draft differs from published snapshot. */
  hasUnpublishedChanges: boolean;
  /** Count of entities explicitly marked 'Unpublished Changes' plus structural diffs. */
  pendingChangesCount: number;
  lastSavedAt: string;
  saving: boolean;
  storageError: string | null;
  demoModeEnabled: boolean;

  nav: NavigationState;
  cmsModule: CmsModuleId;
  setCmsModule: (mod: CmsModuleId) => void;
  cmsCollectionFilter: string;
  setCmsCollectionFilter: (col: string) => void;
  navigate: (screen: ScreenId, param?: string) => void;
  notify: (message: string, tone?: 'success' | 'info' | 'warning') => void;
  toasts: ToastMessage[];
  dismissToast: (id: number) => void;

  // Quick contact modal state (shared across public CTAs)
  contactOpen: boolean;
  contactSubject: string;
  openContact: (subject?: string) => void;
  closeContact: () => void;

  // Draft CMS mutations (saved to IndexedDB draft; never leak to publicState until publishAllChanges)
  updatePackage: (pkg: HolidayPackage) => void;
  createPackage: (pkg: HolidayPackage) => void;
  duplicatePackage: (id: string) => HolidayPackage | null;
  archivePackage: (id: string) => void;
  restorePackage: (id: string) => void;
  deletePackage: (id: string) => void;
  updateCampaign: (camp: HeroCampaign) => void;
  createCampaign: (camp: HeroCampaign) => void;
  deleteCampaign: (id: string) => void;
  reorderHomepageSections: (sections: HomepageSection[]) => void;
  updateHomepageSection: (section: HomepageSection) => void;
  updateService: (srv: TravelServicePage) => void;
  updateDestination: (dst: DestinationGuide) => void;
  createDestination: (dst: DestinationGuide) => void;
  deleteDestination: (id: string) => void;
  updateOffer: (offer: SeasonalOffer) => void;
  createOffer: (offer: SeasonalOffer) => void;
  deleteOffer: (id: string) => void;
  updateGuide: (guide: TravelGuidePost) => void;
  createGuide: (guide: TravelGuidePost) => void;
  deleteGuide: (id: string) => void;
  updateNavItems: (items: NavMenuItem[]) => void;
  updateSettings: (settings: SiteSettings) => void;
  addMediaAsset: (asset: MediaAsset) => void;
  updateMediaAsset: (asset: MediaAsset) => void;
  deleteMediaAsset: (id: string) => void;
  uploadMediaFile: (file: File, meta: { title?: string; category: MediaAsset['category'] }) => Promise<MediaAsset>;

  // Customer inquiry persistence & CRM updates (local IndexedDB in demo mode)
  addInquiry: (inquiry: Omit<InquiryRecord, 'id' | 'createdAt' | 'status' | 'internalNote' | 'updatedAt'>) => void;
  updateInquiry: (id: string, patch: { status?: InquiryStatus; internalNote?: string }) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;

  // Explicit publication & portable backup lifecycle
  publishAllChanges: () => Promise<void>;
  discardDraftChanges: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  exportBackup: () => Promise<void>;
  importBackup: (payload: unknown) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function contentSignature(s: CmsState): string {
  const { inquiries: _inq, settings, ...rest } = s;
  const { lastPublishedAt: _pub, ...settingsRest } = settings;
  return JSON.stringify({ ...rest, settings: settingsRest });
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [envelope, setEnvelope] = useState<PersistedWorkspaceEnvelope>(() =>
    buildInitialEnvelope(INITIAL_STATE)
  );
  const [hydrated, setHydrated] = useState(false);
  const [nav, setNav] = useState<NavigationState>(parseHash);
  const [cmsModule, setCmsModuleState] = useState<CmsModuleId>(() => {
    const initial = parseHash();
    if (initial.screen === 'cms-content' && initial.param && VALID_MODULES.includes(initial.param as CmsModuleId)) {
      return initial.param as CmsModuleId;
    }
    return 'packages';
  });
  const [cmsCollectionFilter, setCmsCollectionFilter] = useState<string>('All');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('General Travel Assistance');
  const [saving, setSaving] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const demoModeEnabled = isDemoModeEnabled();
  const envelopeRef = useRef<PersistedWorkspaceEnvelope>(envelope);
  const saveTimerRef = useRef<number | null>(null);
  const hasHydratedRef = useRef(false);

  useEffect(() => {
    envelopeRef.current = envelope;
  }, [envelope]);

  const notify = useCallback((message: string, tone: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // Hydrate workspace from browser IndexedDB (with one-time legacy localStorage migration)
  useEffect(() => {
    let active = true;
    indexedDbRepository
      .loadWorkspace(INITIAL_STATE)
      .then((loaded) => {
        if (!active) return;
        envelopeRef.current = loaded;
        setEnvelope(loaded);
        setStorageError(null);
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Local browser storage (IndexedDB) is unavailable. Edits will remain in memory only.';
        setStorageError(msg);
      })
      .finally(() => {
        if (active) {
          hasHydratedRef.current = true;
          setHydrated(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Cleanup any pending save timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  // Sync browser <title>, <meta name="description">, and robots directives
  useEffect(() => {
    const isCms = nav.screen.startsWith('cms-');
    const title = isCms
      ? 'Azmeel Travels CMS (Demo Mode)'
      : envelope.published.settings.defaultSeoTitle;
    const desc = envelope.published.settings.defaultSeoDescription;
    if (title) document.title = title;
    if (desc) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', desc);
    }

    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = isCms ? 'noindex, nofollow' : 'index, follow';
  }, [nav.screen, envelope.published.settings.defaultSeoTitle, envelope.published.settings.defaultSeoDescription]);

  // Keep cmsModule synchronized when hash changes
  useEffect(() => {
    const onHash = () => {
      const next = parseHash();
      setNav(next);
      if (next.screen === 'cms-content' && next.param && VALID_MODULES.includes(next.param as CmsModuleId)) {
        setCmsModuleState(next.param as CmsModuleId);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((screen: ScreenId, param?: string) => {
    const hash = param ? `#/${screen}/${encodeURIComponent(param)}` : `#/${screen}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setNav({ screen, param });
    if (screen === 'cms-content' && param && VALID_MODULES.includes(param as CmsModuleId)) {
      setCmsModuleState(param as CmsModuleId);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const setCmsModule = useCallback((mod: CmsModuleId) => {
    setCmsModuleState(mod);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openContact = useCallback((subject?: string) => {
    setContactSubject(subject || 'General Travel Assistance');
    setContactOpen(true);
  }, []);

  const closeContact = useCallback(() => {
    setContactOpen(false);
  }, []);

  const flushDraftToDb = useCallback(
    async (draftToSave: CmsState) => {
      if (!hasHydratedRef.current) return;
      setSaving(true);
      try {
        const persisted = await indexedDbRepository.saveDraft(draftToSave, envelopeRef.current);
        envelopeRef.current = {
          ...envelopeRef.current,
          updatedAt: persisted.updatedAt,
        };
        setEnvelope((prev) => ({ ...prev, updatedAt: persisted.updatedAt }));
        setStorageError(null);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to save draft changes to local browser storage (IndexedDB).';
        setStorageError(msg);
        notify(msg, 'warning');
      } finally {
        setSaving(false);
      }
    },
    [notify]
  );

  const scheduleDraftSave = useCallback(
    (nextDraft: CmsState) => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        void flushDraftToDb(nextDraft);
      }, 250);
    },
    [flushDraftToDb]
  );

  const mutateDraft = useCallback(
    (updater: (draft: CmsState) => CmsState) => {
      setEnvelope((prev) => {
        const nextDraft = updater(prev.draft);
        const nextEnv: PersistedWorkspaceEnvelope = {
          ...prev,
          draft: nextDraft,
          updatedAt: new Date().toISOString(),
        };
        envelopeRef.current = nextEnv;
        scheduleDraftSave(nextDraft);
        return nextEnv;
      });
    },
    [scheduleDraftSave]
  );

  const updatePackage = useCallback(
    (pkg: HolidayPackage) => {
      mutateDraft((draft) => ({
        ...draft,
        packages: draft.packages.map((p) => (p.id === pkg.id ? pkg : p)),
      }));
    },
    [mutateDraft]
  );

  const createPackage = useCallback(
    (pkg: HolidayPackage) => {
      mutateDraft((draft) => ({
        ...draft,
        packages: [pkg, ...draft.packages],
      }));
    },
    [mutateDraft]
  );

  const duplicatePackage = useCallback(
    (id: string): HolidayPackage | null => {
      let created: HolidayPackage | null = null;
      mutateDraft((draft) => {
        const src = draft.packages.find((p) => p.id === id);
        if (!src) return draft;
        const suffix = Date.now().toString().slice(-4);
        const copy: HolidayPackage = {
          ...deepClone(src),
          id: makeEntityId('pkg'),
          slug: `${src.slug}-copy-${suffix}`,
          title: `${src.title} (Copy)`,
          status: 'Draft',
          featured: false,
          updatedAt: formatIsoDate(),
        };
        created = copy;
        return { ...draft, packages: [copy, ...draft.packages] };
      });
      return created;
    },
    [mutateDraft]
  );

  const archivePackage = useCallback(
    (id: string) => {
      mutateDraft((draft) => ({
        ...draft,
        packages: draft.packages.map((p) =>
          p.id === id ? { ...p, status: 'Archived', featured: false, updatedAt: formatIsoDate() } : p
        ),
      }));
    },
    [mutateDraft]
  );

  const restorePackage = useCallback(
    (id: string) => {
      mutateDraft((draft) => ({
        ...draft,
        packages: draft.packages.map((p) =>
          p.id === id ? { ...p, status: 'Draft', updatedAt: formatIsoDate() } : p
        ),
      }));
    },
    [mutateDraft]
  );

  const deletePackage = useCallback(
    (id: string) => {
      mutateDraft((draft) => ({
        ...draft,
        packages: draft.packages.filter((p) => p.id !== id),
      }));
    },
    [mutateDraft]
  );

  const updateCampaign = useCallback(
    (camp: HeroCampaign) => {
      mutateDraft((draft) => ({
        ...draft,
        campaigns: draft.campaigns.map((c) => (c.id === camp.id ? camp : c)),
      }));
    },
    [mutateDraft]
  );

  const createCampaign = useCallback(
    (camp: HeroCampaign) => {
      mutateDraft((draft) => ({
        ...draft,
        campaigns: [...draft.campaigns, camp],
      }));
    },
    [mutateDraft]
  );

  const deleteCampaign = useCallback(
    (id: string) => {
      mutateDraft((draft) => ({
        ...draft,
        campaigns: draft.campaigns.filter((c) => c.id !== id),
      }));
    },
    [mutateDraft]
  );

  const reorderHomepageSections = useCallback(
    (sections: HomepageSection[]) => {
      mutateDraft((draft) => ({
        ...draft,
        homepageSections: sections.map((s, idx) => ({
          ...s,
          order: idx + 1,
          status: s.status === 'Published' ? 'Unpublished Changes' : s.status,
        })),
      }));
    },
    [mutateDraft]
  );

  const updateHomepageSection = useCallback(
    (section: HomepageSection) => {
      mutateDraft((draft) => ({
        ...draft,
        homepageSections: draft.homepageSections.map((s) => (s.id === section.id ? section : s)),
      }));
    },
    [mutateDraft]
  );

  const updateService = useCallback(
    (srv: TravelServicePage) => {
      mutateDraft((draft) => ({
        ...draft,
        services: draft.services.map((s) => (s.id === srv.id ? srv : s)),
      }));
    },
    [mutateDraft]
  );

  const updateDestination = useCallback(
    (dst: DestinationGuide) => {
      mutateDraft((draft) => ({
        ...draft,
        destinations: draft.destinations.map((d) => (d.id === dst.id ? dst : d)),
      }));
    },
    [mutateDraft]
  );

  const createDestination = useCallback(
    (dst: DestinationGuide) => {
      mutateDraft((draft) => ({
        ...draft,
        destinations: [dst, ...draft.destinations],
      }));
    },
    [mutateDraft]
  );

  const deleteDestination = useCallback(
    (id: string) => {
      mutateDraft((draft) => ({
        ...draft,
        destinations: draft.destinations.filter((d) => d.id !== id),
      }));
    },
    [mutateDraft]
  );

  const updateOffer = useCallback(
    (offer: SeasonalOffer) => {
      mutateDraft((draft) => ({
        ...draft,
        offers: draft.offers.map((o) => (o.id === offer.id ? offer : o)),
      }));
    },
    [mutateDraft]
  );

  const createOffer = useCallback(
    (offer: SeasonalOffer) => {
      mutateDraft((draft) => ({
        ...draft,
        offers: [offer, ...draft.offers],
      }));
    },
    [mutateDraft]
  );

  const deleteOffer = useCallback(
    (id: string) => {
      mutateDraft((draft) => ({
        ...draft,
        offers: draft.offers.filter((o) => o.id !== id),
      }));
    },
    [mutateDraft]
  );

  const updateGuide = useCallback(
    (guide: TravelGuidePost) => {
      mutateDraft((draft) => ({
        ...draft,
        guides: draft.guides.map((g) => (g.id === guide.id ? guide : g)),
      }));
    },
    [mutateDraft]
  );

  const createGuide = useCallback(
    (guide: TravelGuidePost) => {
      mutateDraft((draft) => ({
        ...draft,
        guides: [guide, ...draft.guides],
      }));
    },
    [mutateDraft]
  );

  const deleteGuide = useCallback(
    (id: string) => {
      mutateDraft((draft) => ({
        ...draft,
        guides: draft.guides.filter((g) => g.id !== id),
      }));
    },
    [mutateDraft]
  );

  const updateNavItems = useCallback(
    (items: NavMenuItem[]) => {
      mutateDraft((draft) => ({
        ...draft,
        navItems: items.map((item, idx) => ({ ...item, order: idx + 1 })),
      }));
    },
    [mutateDraft]
  );

  const updateSettings = useCallback(
    (settings: SiteSettings) => {
      mutateDraft((draft) => ({
        ...draft,
        settings,
      }));
    },
    [mutateDraft]
  );

  const addMediaAsset = useCallback(
    (asset: MediaAsset) => {
      mutateDraft((draft) => ({
        ...draft,
        media: [asset, ...draft.media],
      }));
    },
    [mutateDraft]
  );

  const updateMediaAsset = useCallback(
    (asset: MediaAsset) => {
      mutateDraft((draft) => ({
        ...draft,
        media: draft.media.map((m) => (m.id === asset.id ? asset : m)),
      }));
    },
    [mutateDraft]
  );

  const deleteMediaAsset = useCallback(
    (id: string) => {
      const target = envelopeRef.current.draft.media.find((m) => m.id === id);
      if (target && isIndexedDbMediaRef(target.url)) {
        const blobId = extractMediaBlobId(target.url);
        void deleteMediaBlob(blobId);
      }
      mutateDraft((draft) => ({
        ...draft,
        media: draft.media.filter((m) => m.id !== id),
      }));
    },
    [mutateDraft]
  );

  const uploadMediaFile = useCallback(
    async (file: File, meta: { title?: string; category: MediaAsset['category'] }): Promise<MediaAsset> => {
      const compressed = await compressImageFileToBlob(file);
      const blobId = makeEntityId('blob');
      const mediaRef = await saveMediaBlob(blobId, compressed.blob, compressed.mime);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      const asset: MediaAsset = {
        id: makeEntityId('med'),
        title: meta.title?.trim() || cleanName || 'Uploaded Image',
        url: mediaRef,
        category: meta.category,
        dimensions: `${compressed.width}×${compressed.height}`,
        alt: meta.title?.trim() || cleanName || 'Travel photograph',
        uploadedAt: formatIsoDate(),
        source: 'upload',
      };
      addMediaAsset(asset);
      return asset;
    },
    [addMediaAsset]
  );

  const addInquiry = useCallback(
    (inquiry: Omit<InquiryRecord, 'id' | 'createdAt' | 'status' | 'internalNote' | 'updatedAt'>) => {
      const rec: InquiryRecord = {
        ...inquiry,
        id: makeEntityId('INQ').toUpperCase(),
        status: 'New',
        internalNote: '',
        createdAt: formatIsoDate(),
      };
      void indexedDbRepository
        .addInquiry(rec, envelopeRef.current)
        .then((next) => {
          envelopeRef.current = next;
          setEnvelope(next);
          setStorageError(null);
        })
        .catch(() => {
          const msg = 'Could not save your inquiry locally in this browser. Please reach our desk via WhatsApp or phone.';
          setStorageError(msg);
          notify(msg, 'warning');
        });
    },
    [notify]
  );

  const updateInquiry = useCallback(
    async (id: string, patch: { status?: InquiryStatus; internalNote?: string }) => {
      const result = await indexedDbRepository.updateInquiry(id, patch, envelopeRef.current);
      if (!result.updated) {
        throw new Error('Inquiry not found.');
      }
      envelopeRef.current = result.envelope;
      setEnvelope(result.envelope);
      setStorageError(null);
    },
    []
  );

  const deleteInquiry = useCallback(async (id: string) => {
    const next = await indexedDbRepository.deleteInquiry(id, envelopeRef.current);
    envelopeRef.current = next;
    setEnvelope(next);
    setStorageError(null);
  }, []);

  const publishAllChanges = useCallback(async () => {
    setSaving(true);
    try {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const publishedEnv = await indexedDbRepository.publishSnapshot(
        envelopeRef.current.draft,
        envelopeRef.current,
        'Demo Admin (Local Browser)'
      );
      envelopeRef.current = publishedEnv;
      setEnvelope(publishedEnv);
      setStorageError(null);
      notify('Changes published to the live storefront inside this browser.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Publish failed — local browser storage error.';
      setStorageError(msg);
      notify(msg, 'warning');
    } finally {
      setSaving(false);
    }
  }, [notify]);

  const discardDraftChanges = useCallback(async () => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    try {
      const next = await indexedDbRepository.discardDraft(envelopeRef.current);
      envelopeRef.current = next;
      setEnvelope(next);
      setStorageError(null);
      notify('Unpublished draft edits discarded.', 'info');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to discard draft changes.';
      setStorageError(msg);
      notify(msg, 'warning');
    }
  }, [notify]);

  const resetDemoData = useCallback(async () => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    try {
      const next = await indexedDbRepository.resetWorkspace(INITIAL_STATE, envelopeRef.current, true);
      envelopeRef.current = next;
      setEnvelope(next);
      setStorageError(null);
      notify('Content restored to original defaults (local customer inquiries preserved).', 'info');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reset local demo workspace.';
      setStorageError(msg);
      notify(msg, 'warning');
    }
  }, [notify]);

  const exportBackup = useCallback(async () => {
    try {
      const bundle = await indexedDbRepository.exportBackupBundle(envelopeRef.current);
      const json = JSON.stringify(bundle, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `azmeel-workspace-backup-${formatIsoDate()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      const mediaCount = Object.keys(bundle.mediaBlobs || {}).length;
      notify(
        mediaCount > 0
          ? `Backup downloaded (includes ${mediaCount} uploaded media file${mediaCount > 1 ? 's' : ''}).`
          : 'Portable workspace backup downloaded.'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Backup export failed.', 'warning');
    }
  }, [notify]);

  const importBackup = useCallback(
    async (payload: unknown) => {
      const next = await indexedDbRepository.importBackupBundle(payload, INITIAL_STATE, envelopeRef.current);
      envelopeRef.current = next;
      setEnvelope(next);
      setStorageError(null);
      notify('Backup imported into draft. Review and click Publish Changes to update the live view.', 'info');
    },
    [notify]
  );

  const hasUnpublishedChanges = useMemo(
    () => contentSignature(envelope.draft) !== contentSignature(envelope.published),
    [envelope.draft, envelope.published]
  );

  const pendingChangesCount = useMemo(() => {
    const d = envelope.draft;
    const explicit =
      d.packages.filter((p) => p.status === 'Unpublished Changes').length +
      d.campaigns.filter((c) => c.status === 'Unpublished Changes').length +
      d.homepageSections.filter((s) => s.status === 'Unpublished Changes').length +
      d.services.filter((s) => s.status === 'Unpublished Changes').length +
      d.destinations.filter((x) => x.status === 'Unpublished Changes').length +
      d.offers.filter((o) => o.status === 'Unpublished Changes').length +
      d.guides.filter((g) => g.status === 'Unpublished Changes').length;
    if (explicit > 0) return explicit;
    return hasUnpublishedChanges ? 1 : 0;
  }, [envelope.draft, hasUnpublishedChanges]);

  return (
    <StoreContext.Provider
      value={{
        state: envelope.draft,
        publicState: envelope.published,
        publishHistory: envelope.publishHistory || [],
        hydrated,
        hasUnpublishedChanges,
        pendingChangesCount,
        lastSavedAt: envelope.updatedAt,
        saving,
        storageError,
        demoModeEnabled,
        nav,
        cmsModule,
        setCmsModule,
        cmsCollectionFilter,
        setCmsCollectionFilter,
        navigate,
        notify,
        toasts,
        dismissToast,
        contactOpen,
        contactSubject,
        openContact,
        closeContact,
        updatePackage,
        createPackage,
        duplicatePackage,
        archivePackage,
        restorePackage,
        deletePackage,
        updateCampaign,
        createCampaign,
        deleteCampaign,
        reorderHomepageSections,
        updateHomepageSection,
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
        updateNavItems,
        updateSettings,
        addMediaAsset,
        updateMediaAsset,
        deleteMediaAsset,
        uploadMediaFile,
        addInquiry,
        updateInquiry,
        deleteInquiry,
        publishAllChanges,
        discardDraftChanges,
        resetDemoData,
        exportBackup,
        importBackup,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
