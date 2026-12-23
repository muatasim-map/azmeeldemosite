import { CmsState, PersistedWorkspaceEnvelope, PublishLogEntry } from '../types';
import { DEFAULT_ASSISTANT_SETTINGS } from '../assistant/types';
import { deepClone, formatIsoDate, makeEntityId } from '../utils/urlAndText';
import { CURRENT_SCHEMA_VERSION } from './ContentRepository';

const DEAD_IMAGE_FRAGMENTS = [
  'lh3.googleusercontent.com/aida/',
  'photo-1527668702341-a67b2dc40d6c',
  'photo-1541432901042-2d8bd64b3a9b',
  'photo-1508873696983-2df5c920ac1c',
  'photo-1578895101408-1a364853a77d',
  'photo-1599640842225-85d111c60e0b',
  'photo-1572252009286-268adec5caea',
  'photo-1567449303183-ae0d6ed1498e',
  'photo-1563245372-f21724e3856d',
  'photo-1507679799987-c73779587ccf',
];

function isStaleImageUrl(url?: string): boolean {
  if (!url || !url.trim()) return true;
  return DEAD_IMAGE_FRAGMENTS.some((frag) => url.includes(frag));
}

function repairImage(current: string | undefined, seedFallback: string | undefined): string {
  if (isStaleImageUrl(current) && seedFallback) return seedFallback;
  return current || seedFallback || '';
}

export function mergeWithSeed(partial: Partial<CmsState> | null | undefined, seed: CmsState): CmsState {
  if (!partial) return deepClone(seed);

  const seedPkgById = new Map(seed.packages.map((p) => [p.id, p]));
  const rawPackages =
    Array.isArray(partial.packages) && partial.packages.length > 0 ? partial.packages : seed.packages;
  const packages = rawPackages.map((p) => {
    const sp = seedPkgById.get(p.id);
    if (!sp) return p;
    const coverImage = repairImage(p.coverImage, sp.coverImage);
    const gallery = Array.isArray(p.gallery)
      ? p.gallery.map((g, idx) => repairImage(g, sp.gallery[idx] || sp.coverImage))
      : sp.gallery;
    const itinerary = Array.isArray(p.itinerary)
      ? p.itinerary.map((day, idx) => {
          const sd = sp.itinerary.find((d) => d.id === day.id) || sp.itinerary[idx];
          if (!day.image) return day;
          return { ...day, image: repairImage(day.image, sd?.image || sp.coverImage) };
        })
      : sp.itinerary;
    return { ...p, coverImage, gallery, itinerary };
  });

  const seedCampById = new Map(seed.campaigns.map((c) => [c.id, c]));
  const rawCampaigns =
    Array.isArray(partial.campaigns) && partial.campaigns.length > 0 ? partial.campaigns : seed.campaigns;
  const campaigns = rawCampaigns.map((c) => {
    const sc = seedCampById.get(c.id);
    if (!sc) return c;
    return { ...c, image: repairImage(c.image, sc.image) };
  });

  const homepageSections =
    Array.isArray(partial.homepageSections) && partial.homepageSections.length >= seed.homepageSections.length
      ? partial.homepageSections
      : (() => {
          const existingByKey = new Map((partial.homepageSections || []).map((s) => [s.key, s]));
          return seed.homepageSections.map((s) => existingByKey.get(s.key) || s);
        })();

  const seedSrvById = new Map(seed.services.map((s) => [s.id, s]));
  const rawServices =
    Array.isArray(partial.services) && partial.services.length > 0 ? partial.services : seed.services;
  const services = rawServices.map((s) => {
    const ss = seedSrvById.get(s.id);
    if (!ss) return s;
    const heroImage = repairImage(s.heroImage, ss.heroImage);
    const offerings = Array.isArray(s.offerings)
      ? s.offerings.map((o, idx) => {
          const so = ss.offerings.find((x) => x.id === o.id) || ss.offerings[idx];
          return { ...o, image: repairImage(o.image, so?.image || ss.heroImage) };
        })
      : ss.offerings;
    return { ...s, heroImage, offerings };
  });

  const seedDestById = new Map(seed.destinations.map((d) => [d.id, d]));
  const rawDestinations =
    Array.isArray(partial.destinations) && partial.destinations.length >= seed.destinations.length
      ? partial.destinations
      : (() => {
          const existingById = new Map((partial.destinations || []).map((d) => [d.id, d]));
          return seed.destinations.map((d) => existingById.get(d.id) || d);
        })();
  const destinations = rawDestinations.map((d) => {
    const sd = seedDestById.get(d.id);
    if (!sd) return d;
    const heroImage = repairImage(d.heroImage, sd.heroImage);
    const neighborhoods = Array.isArray(d.neighborhoods)
      ? d.neighborhoods.map((n, idx) => ({
          ...n,
          image: repairImage(n.image, sd.neighborhoods[idx]?.image || sd.heroImage),
        }))
      : sd.neighborhoods;
    const attractions = Array.isArray(d.attractions)
      ? d.attractions.map((a, idx) => ({
          ...a,
          image: repairImage(a.image, sd.attractions[idx]?.image || sd.heroImage),
        }))
      : sd.attractions;
    return { ...d, heroImage, neighborhoods, attractions };
  });

  let navItems =
    Array.isArray(partial.navItems) && partial.navItems.length > 0 ? [...partial.navItems] : [...seed.navItems];
  if (!navItems.some((item) => item.targetScreen === 'destinations')) {
    const destSeed = seed.navItems.find((item) => item.targetScreen === 'destinations');
    if (destSeed) {
      const customIdx = navItems.findIndex((item) => item.targetScreen === 'customized');
      const insertAt = customIdx >= 0 ? customIdx + 1 : Math.min(4, navItems.length);
      navItems.splice(insertAt, 0, deepClone(destSeed));
      navItems = navItems.map((item, idx) => ({ ...item, order: idx + 1 }));
    }
  }
  navItems = navItems.map((item) => {
    if (item.targetParam === 'idp' && item.label === 'International Driving Permits') {
      return { ...item, label: 'Driving Permits' };
    }
    if (item.targetScreen === 'customized' && item.label === 'Customized Holidays') {
      return { ...item, label: 'Customized' };
    }
    return item;
  });

  const seedMediaById = new Map(seed.media.map((m) => [m.id, m]));
  const rawMedia = Array.isArray(partial.media) && partial.media.length > 0 ? partial.media : seed.media;
  const media = rawMedia.map((m) => {
    const sm = seedMediaById.get(m.id);
    if (!sm) return m;
    return { ...m, url: repairImage(m.url, sm.url) };
  });

  const seedGuidesById = new Map(seed.guides.map((g) => [g.id, g]));
  const guides =
    Array.isArray(partial.guides) && partial.guides.length > 0
      ? partial.guides.map((g) => {
          const sg = seedGuidesById.get(g.id);
          return {
            ...g,
            image: repairImage(g.image, sg?.image),
            body: g.body || sg?.body,
            relatedDestinationSlug: g.relatedDestinationSlug || sg?.relatedDestinationSlug,
          };
        })
      : seed.guides;

  const seedOffersById = new Map(seed.offers.map((o) => [o.id, o]));
  const rawOffers = Array.isArray(partial.offers) && partial.offers.length > 0 ? partial.offers : seed.offers;
  const offers = rawOffers.map((o) => {
    const so = seedOffersById.get(o.id);
    if (!so) return o;
    return { ...o, image: repairImage(o.image, so.image) };
  });

  const settings = partial.settings
    ? {
        ...seed.settings,
        ...partial.settings,
        defaultOgImage: repairImage(partial.settings.defaultOgImage, seed.settings.defaultOgImage),
        officeCities:
          !partial.settings.officeCities || partial.settings.officeCities === 'Riyadh · Jeddah · Al Khobar'
            ? seed.settings.officeCities
            : partial.settings.officeCities,
        hours:
          !partial.settings.hours || partial.settings.hours.includes('(Demo Hours)')
            ? seed.settings.hours
            : partial.settings.hours,
        phone:
          !partial.settings.phone || partial.settings.phone.includes('(Demo)')
            ? seed.settings.phone
            : partial.settings.phone,
        whatsapp:
          !partial.settings.whatsapp || partial.settings.whatsapp.includes('(Demo)')
            ? seed.settings.whatsapp
            : partial.settings.whatsapp,
        email:
          !partial.settings.email || partial.settings.email.endsWith('.demo')
            ? seed.settings.email
            : partial.settings.email,
        footerCopyright:
          !partial.settings.footerCopyright || partial.settings.footerCopyright.includes('(Demo Data)')
            ? seed.settings.footerCopyright
            : partial.settings.footerCopyright,
        assistant: {
          ...DEFAULT_ASSISTANT_SETTINGS,
          ...(seed.settings.assistant || {}),
          ...(partial.settings.assistant || {}),
          allowedCategories: {
            ...DEFAULT_ASSISTANT_SETTINGS.allowedCategories,
            ...(seed.settings.assistant?.allowedCategories || {}),
            ...(partial.settings.assistant?.allowedCategories || {}),
          },
        },
      }
    : seed.settings;

  const inquiries = Array.isArray(partial.inquiries) ? partial.inquiries : [];

  return deepClone({
    packages,
    campaigns,
    homepageSections,
    services,
    destinations,
    navItems,
    media,
    guides,
    offers,
    settings,
    inquiries,
  });
}

export function buildInitialEnvelope(seed: CmsState): PersistedWorkspaceEnvelope {
  const initialDraft = deepClone(seed);
  const initialPublished = deepClone(seed);
  initialPublished.packages = initialPublished.packages.map((p) =>
    p.status === 'Unpublished Changes' ? { ...p, status: 'Published' } : p
  );
  initialPublished.campaigns = initialPublished.campaigns.map((c) =>
    c.status === 'Unpublished Changes' ? { ...c, status: 'Published' } : c
  );
  initialPublished.services = initialPublished.services.map((s) =>
    s.status === 'Unpublished Changes' ? { ...s, status: 'Published' } : s
  );
  initialPublished.homepageSections = initialPublished.homepageSections.map((s) =>
    s.status === 'Unpublished Changes' ? { ...s, status: 'Published' } : s
  );

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    draft: initialDraft,
    published: initialPublished,
    inquiries: [],
    publishHistory: [],
    updatedAt: new Date().toISOString(),
  };
}

export function promoteDraftToPublished(
  draft: CmsState,
  inquiries: PersistedWorkspaceEnvelope['inquiries'],
  existingHistory: PublishLogEntry[],
  actor: string
): { promoted: CmsState; history: PublishLogEntry[] } {
  const publishedAt = formatIsoDate();
  const promoted = deepClone({
    ...draft,
    inquiries,
    packages: draft.packages.map((p) =>
      p.status === 'Unpublished Changes' ? { ...p, status: 'Published' as const } : p
    ),
    campaigns: draft.campaigns.map((c) =>
      c.status === 'Unpublished Changes' ? { ...c, status: 'Published' as const } : c
    ),
    homepageSections: draft.homepageSections.map((s) =>
      s.status === 'Unpublished Changes' ? { ...s, status: 'Published' as const } : s
    ),
    services: draft.services.map((s) =>
      s.status === 'Unpublished Changes' ? { ...s, status: 'Published' as const } : s
    ),
    destinations: draft.destinations.map((d) =>
      d.status === 'Unpublished Changes' ? { ...d, status: 'Published' as const } : d
    ),
    guides: draft.guides.map((g) =>
      g.status === 'Unpublished Changes' ? { ...g, status: 'Published' as const } : g
    ),
    offers: draft.offers.map((o) =>
      o.status === 'Unpublished Changes' ? { ...o, status: 'Published' as const } : o
    ),
    settings: { ...draft.settings, lastPublishedAt: publishedAt },
  });

  const livePackages = promoted.packages.filter((p) => p.status === 'Published').length;
  const liveDestinations = promoted.destinations.filter((d) => d.status === 'Published').length;

  const entry: PublishLogEntry = {
    id: makeEntityId('pub'),
    publishedAt,
    summary: `Published storefront snapshot (${livePackages} packages, ${liveDestinations} destinations)`,
    actor,
    packageCount: livePackages,
    destinationCount: liveDestinations,
  };

  return {
    promoted,
    history: [entry, ...existingHistory].slice(0, 30),
  };
}

export interface ParsedBackupPayload {
  draftCandidate: Partial<CmsState>;
  inquiriesCandidate?: PersistedWorkspaceEnvelope['inquiries'];
  mediaBlobs?: Record<string, { mime: string; dataUrl: string; updatedAt?: string }>;
}

/**
 * Accepts both the new portable `WorkspaceBackupBundle` format and legacy raw
 * envelope / draft exports. Throws a readable error if malformed.
 */
export function parseBackupPayload(payload: unknown): ParsedBackupPayload {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Backup file must be a valid JSON object.');
  }

  const record = payload as Record<string, unknown>;
  let draftCandidate: unknown = null;
  let inquiriesCandidate: unknown = undefined;
  let mediaBlobs: ParsedBackupPayload['mediaBlobs'] = undefined;

  if (record.format === 'azmeel-travels-backup' && record.envelope && typeof record.envelope === 'object') {
    const env = record.envelope as Record<string, unknown>;
    draftCandidate = env.draft ?? env.published;
    inquiriesCandidate = env.inquiries;
    if (record.mediaBlobs && typeof record.mediaBlobs === 'object') {
      mediaBlobs = record.mediaBlobs as ParsedBackupPayload['mediaBlobs'];
    }
  } else if (record.draft && typeof record.draft === 'object') {
    draftCandidate = record.draft;
    inquiriesCandidate = record.inquiries;
  } else if (record.content && typeof record.content === 'object') {
    draftCandidate = record.content;
  } else {
    draftCandidate = record;
  }

  if (!draftCandidate || typeof draftCandidate !== 'object') {
    throw new Error('Backup JSON does not contain a recognizable CMS content object.');
  }

  const candidate = draftCandidate as Partial<CmsState>;
  if (!Array.isArray(candidate.packages) && !Array.isArray(candidate.destinations)) {
    throw new Error('Backup JSON must include at least a packages or destinations array.');
  }

  return {
    draftCandidate: candidate,
    inquiriesCandidate: Array.isArray(inquiriesCandidate)
      ? (inquiriesCandidate as PersistedWorkspaceEnvelope['inquiries'])
      : undefined,
    mediaBlobs,
  };
}
