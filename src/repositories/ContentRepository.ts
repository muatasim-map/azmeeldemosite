import { CmsState, InquiryRecord, InquiryStatus, PersistedWorkspaceEnvelope } from '../types';

export const CURRENT_SCHEMA_VERSION = 2;

export interface ExportedMediaEntry {
  mime: string;
  dataUrl: string;
  updatedAt: string;
}

/**
 * Versioned portable backup format for exporting/importing a complete demo workspace
 * (content, inquiries, publish history, and uploaded browser media blobs).
 */
export interface WorkspaceBackupBundle {
  format: 'azmeel-travels-backup';
  schemaVersion: number;
  exportedAt: string;
  envelope: PersistedWorkspaceEnvelope;
  mediaBlobs?: Record<string, ExportedMediaEntry>;
}

/**
 * Provider-independent persistence boundary.
 * Current implementation uses browser IndexedDB (`IndexedDbRepository`).
 * When migrating to Supabase, implement this same contract against Postgres + Storage.
 */
export interface ContentRepository {
  loadWorkspace(seed: CmsState): Promise<PersistedWorkspaceEnvelope>;
  saveDraft(
    draft: CmsState,
    current: PersistedWorkspaceEnvelope
  ): Promise<PersistedWorkspaceEnvelope>;
  publishSnapshot(
    draft: CmsState,
    current: PersistedWorkspaceEnvelope,
    actor: string
  ): Promise<PersistedWorkspaceEnvelope>;
  discardDraft(current: PersistedWorkspaceEnvelope): Promise<PersistedWorkspaceEnvelope>;
  addInquiry(
    inquiry: InquiryRecord,
    current: PersistedWorkspaceEnvelope
  ): Promise<PersistedWorkspaceEnvelope>;
  updateInquiry(
    id: string,
    patch: { status?: InquiryStatus; internalNote?: string },
    current: PersistedWorkspaceEnvelope
  ): Promise<{ envelope: PersistedWorkspaceEnvelope; updated: InquiryRecord | null }>;
  deleteInquiry(
    id: string,
    current: PersistedWorkspaceEnvelope
  ): Promise<PersistedWorkspaceEnvelope>;
  resetWorkspace(
    seed: CmsState,
    current: PersistedWorkspaceEnvelope,
    preserveInquiries: boolean
  ): Promise<PersistedWorkspaceEnvelope>;
  exportBackupBundle(current: PersistedWorkspaceEnvelope): Promise<WorkspaceBackupBundle>;
  importBackupBundle(
    payload: unknown,
    seed: CmsState,
    current: PersistedWorkspaceEnvelope
  ): Promise<PersistedWorkspaceEnvelope>;
}
