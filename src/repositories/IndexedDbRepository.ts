import {
  STORAGE_KEYS,
  WORKSPACE_RECORD_KEY,
  WORKSPACE_STORE,
  writeClientPreferences,
} from '../config/appConfig';
import { CmsState, InquiryRecord, InquiryStatus, PersistedWorkspaceEnvelope } from '../types';
import { deepClone } from '../utils/urlAndText';
import {
  ContentRepository,
  CURRENT_SCHEMA_VERSION,
  WorkspaceBackupBundle,
} from './ContentRepository';
import { idbRequestToPromise, openAzmeelDb, txComplete } from './azmeelDb';
import { exportAllMediaBlobs, importMediaBlobs } from './mediaBlobStore';
import {
  buildInitialEnvelope,
  mergeWithSeed,
  parseBackupPayload,
  promoteDraftToPublished,
} from './workspaceMerge';

async function readEnvelopeFromDb(): Promise<PersistedWorkspaceEnvelope | null> {
  const db = await openAzmeelDb();
  const tx = db.transaction(WORKSPACE_STORE, 'readonly');
  const raw = await idbRequestToPromise<PersistedWorkspaceEnvelope | undefined>(
    tx.objectStore(WORKSPACE_STORE).get(WORKSPACE_RECORD_KEY)
  );
  if (!raw || typeof raw !== 'object' || !raw.draft || !raw.published) {
    return null;
  }
  return raw;
}

async function writeEnvelopeToDb(envelope: PersistedWorkspaceEnvelope): Promise<void> {
  const db = await openAzmeelDb();
  const tx = db.transaction(WORKSPACE_STORE, 'readwrite');
  tx.objectStore(WORKSPACE_STORE).put(envelope, WORKSPACE_RECORD_KEY);
  await txComplete(tx);
}

/**
 * One-time, non-destructive migration from earlier localStorage persistence keys.
 * Never overwrites data once IndexedDB already holds a workspace envelope.
 */
function readLegacyLocalStorageEnvelope(seed: CmsState): PersistedWorkspaceEnvelope | null {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEYS.legacyV2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<PersistedWorkspaceEnvelope>;
      if (parsed && parsed.draft && parsed.published) {
        const inquiries = Array.isArray(parsed.inquiries)
          ? parsed.inquiries
          : Array.isArray(parsed.draft.inquiries)
            ? parsed.draft.inquiries
            : [];
        return {
          schemaVersion: CURRENT_SCHEMA_VERSION,
          draft: mergeWithSeed({ ...parsed.draft, inquiries }, seed),
          published: mergeWithSeed({ ...parsed.published, inquiries }, seed),
          inquiries,
          publishHistory: Array.isArray(parsed.publishHistory) ? parsed.publishHistory : [],
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    }

    const rawV1 = window.localStorage.getItem(STORAGE_KEYS.legacyV1);
    if (rawV1) {
      const legacy = JSON.parse(rawV1) as Partial<CmsState>;
      const migrated = buildInitialEnvelope(seed);
      migrated.draft = mergeWithSeed(legacy, seed);
      migrated.inquiries = Array.isArray(legacy.inquiries) ? legacy.inquiries : [];
      return migrated;
    }
  } catch {
    // Ignore malformed legacy localStorage data and proceed cleanly
  }
  return null;
}

export class IndexedDbRepository implements ContentRepository {
  async loadWorkspace(seed: CmsState): Promise<PersistedWorkspaceEnvelope> {
    const existing = await readEnvelopeFromDb();
    if (existing) {
      const inquiries = Array.isArray(existing.inquiries)
        ? existing.inquiries
        : Array.isArray(existing.draft.inquiries)
          ? existing.draft.inquiries
          : [];
      return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        draft: mergeWithSeed({ ...existing.draft, inquiries }, seed),
        published: mergeWithSeed({ ...existing.published, inquiries }, seed),
        inquiries,
        publishHistory: Array.isArray(existing.publishHistory) ? existing.publishHistory : [],
        updatedAt: existing.updatedAt || new Date().toISOString(),
      };
    }

    const migrated = readLegacyLocalStorageEnvelope(seed);
    if (migrated) {
      await writeEnvelopeToDb(migrated);
      writeClientPreferences({ migratedFromLocalStorage: true });
      return migrated;
    }

    const fresh = buildInitialEnvelope(seed);
    await writeEnvelopeToDb(fresh);
    return fresh;
  }

  async saveDraft(
    draft: CmsState,
    current: PersistedWorkspaceEnvelope
  ): Promise<PersistedWorkspaceEnvelope> {
    const inquiries = deepClone(current.inquiries);
    const next: PersistedWorkspaceEnvelope = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      draft: deepClone({ ...draft, inquiries }),
      published: deepClone({ ...current.published, inquiries }),
      inquiries,
      publishHistory: deepClone(current.publishHistory || []),
      updatedAt: new Date().toISOString(),
    };
    await writeEnvelopeToDb(next);
    return next;
  }

  async publishSnapshot(
    draft: CmsState,
    current: PersistedWorkspaceEnvelope,
    actor: string
  ): Promise<PersistedWorkspaceEnvelope> {
    const { promoted, history } = promoteDraftToPublished(
      draft,
      deepClone(current.inquiries),
      current.publishHistory || [],
      actor
    );
    const next: PersistedWorkspaceEnvelope = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      draft: deepClone(promoted),
      published: deepClone(promoted),
      inquiries: deepClone(current.inquiries),
      publishHistory: history,
      updatedAt: new Date().toISOString(),
    };
    await writeEnvelopeToDb(next);
    return next;
  }

  async discardDraft(current: PersistedWorkspaceEnvelope): Promise<PersistedWorkspaceEnvelope> {
    const inquiries = deepClone(current.inquiries);
    const next: PersistedWorkspaceEnvelope = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      draft: deepClone({ ...current.published, inquiries }),
      published: deepClone({ ...current.published, inquiries }),
      inquiries,
      publishHistory: deepClone(current.publishHistory || []),
      updatedAt: new Date().toISOString(),
    };
    await writeEnvelopeToDb(next);
    return next;
  }

  async addInquiry(
    inquiry: InquiryRecord,
    current: PersistedWorkspaceEnvelope
  ): Promise<PersistedWorkspaceEnvelope> {
    const inquiries = [deepClone(inquiry), ...current.inquiries];
    const next: PersistedWorkspaceEnvelope = {
      ...current,
      draft: { ...current.draft, inquiries },
      published: { ...current.published, inquiries },
      inquiries,
      updatedAt: new Date().toISOString(),
    };
    await writeEnvelopeToDb(next);
    return next;
  }

  async updateInquiry(
    id: string,
    patch: { status?: InquiryStatus; internalNote?: string },
    current: PersistedWorkspaceEnvelope
  ): Promise<{ envelope: PersistedWorkspaceEnvelope; updated: InquiryRecord | null }> {
    let updated: InquiryRecord | null = null;
    const now = new Date().toISOString().slice(0, 10);
    const inquiries = current.inquiries.map((item) => {
      if (item.id !== id) return item;
      updated = {
        ...item,
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.internalNote !== undefined ? { internalNote: patch.internalNote } : {}),
        updatedAt: now,
      };
      return updated;
    });
    if (!updated) {
      return { envelope: current, updated: null };
    }
    const next: PersistedWorkspaceEnvelope = {
      ...current,
      draft: { ...current.draft, inquiries },
      published: { ...current.published, inquiries },
      inquiries,
      updatedAt: new Date().toISOString(),
    };
    await writeEnvelopeToDb(next);
    return { envelope: next, updated };
  }

  async deleteInquiry(
    id: string,
    current: PersistedWorkspaceEnvelope
  ): Promise<PersistedWorkspaceEnvelope> {
    const inquiries = current.inquiries.filter((item) => item.id !== id);
    const next: PersistedWorkspaceEnvelope = {
      ...current,
      draft: { ...current.draft, inquiries },
      published: { ...current.published, inquiries },
      inquiries,
      updatedAt: new Date().toISOString(),
    };
    await writeEnvelopeToDb(next);
    return next;
  }

  async resetWorkspace(
    seed: CmsState,
    current: PersistedWorkspaceEnvelope,
    preserveInquiries: boolean
  ): Promise<PersistedWorkspaceEnvelope> {
    const fresh = buildInitialEnvelope(seed);
    if (preserveInquiries) {
      fresh.inquiries = deepClone(current.inquiries);
      fresh.draft.inquiries = deepClone(current.inquiries);
      fresh.published.inquiries = deepClone(current.inquiries);
    }
    await writeEnvelopeToDb(fresh);
    return fresh;
  }

  async exportBackupBundle(current: PersistedWorkspaceEnvelope): Promise<WorkspaceBackupBundle> {
    const mediaBlobs = await exportAllMediaBlobs();
    return {
      format: 'azmeel-travels-backup',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      envelope: deepClone(current),
      mediaBlobs,
    };
  }

  async importBackupBundle(
    payload: unknown,
    seed: CmsState,
    current: PersistedWorkspaceEnvelope
  ): Promise<PersistedWorkspaceEnvelope> {
    const parsed = parseBackupPayload(payload);
    if (parsed.mediaBlobs) {
      await importMediaBlobs(parsed.mediaBlobs);
    }
    const inquiries = parsed.inquiriesCandidate
      ? deepClone(parsed.inquiriesCandidate)
      : deepClone(current.inquiries);
    const nextDraft = mergeWithSeed({ ...parsed.draftCandidate, inquiries }, seed);
    const next: PersistedWorkspaceEnvelope = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      draft: nextDraft,
      published: deepClone({ ...current.published, inquiries }),
      inquiries,
      publishHistory: deepClone(current.publishHistory || []),
      updatedAt: new Date().toISOString(),
    };
    await writeEnvelopeToDb(next);
    return next;
  }
}

export const indexedDbRepository: ContentRepository = new IndexedDbRepository();
