# Data Model & Persistence

## Storage Layers (Demo Phase)
| Layer | Store / Key | Contents |
| --- | --- | --- |
| IndexedDB (`azmeel_travels_db`, v1) | `workspace` / `cms_envelope_v1` | `PersistedWorkspaceEnvelope` (draft, published, inquiries, publishHistory, schemaVersion, updatedAt) |
| IndexedDB (`azmeel_travels_db`, v1) | `media_blobs` (keyPath: `id`) | Compressed JPEG `Blob` uploads referenced by `idb-media://<id>` |
| `localStorage` | `azmeel_prefs_v1` | Tiny UI preference flags (`demoNoticeAcknowledged`, `migratedFromLocalStorage`) |

One-time non-destructive migration reads legacy `localStorage` keys (`azmeel_travels_cms_v2` / `azmeel_travels_cms_v1`) only when IndexedDB has no saved workspace yet.

## Core Entities (`src/types.ts`)
- `HolidayPackage` (covers both regular packages and `isCruise: true` voyages, with `ItineraryDay[]`)
- `HeroCampaign` (`editable` or `artwork` mode, date window, priority, enabled flag)
- `HomepageSection` (CMS-controlled ordering, visibility, max items)
- `TravelServicePage` (categories, offerings, checklists, process steps, FAQs, availability flags)
- `DestinationGuide` (country/city overview, Top 10 City ordering, neighborhoods, attractions, experiences, seasons)
- `NavMenuItem`, `SeasonalOffer`, `TravelGuidePost`, `MediaAsset`, `SiteSettings`, `AssistantSettings`
- `InquiryRecord` (`New` / `Contacted` / `Quoted` / `Closed` + advisor `internalNote`)
- `PublishLogEntry` (timestamped local publish audit entries)

## Portable Backup Bundle (`WorkspaceBackupBundle`)
Exported from **CMS → Settings → Branding & General → Portable Workspace & Media Backup**:
```json
{
  "format": "azmeel-travels-backup",
  "schemaVersion": 2,
  "exportedAt": "2026-...",
  "envelope": { "draft": {}, "published": {}, "inquiries": [], "publishHistory": [] },
  "mediaBlobs": {
    "blob-...": { "mime": "image/jpeg", "dataUrl": "data:image/jpeg;base64,...", "updatedAt": "..." }
  }
}
```
Importing validates structure safely, restores media blobs to IndexedDB, and loads content into **draft** (never overwriting live `publicState` until reviewed and published).
