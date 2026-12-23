export const APP_VERSION = '1.0.0-demo';
export const APP_NAME = 'Azmeel Travels';

export const DB_NAME = 'azmeel_travels_db';
export const DB_VERSION = 1;
export const WORKSPACE_STORE = 'workspace';
export const MEDIA_BLOB_STORE = 'media_blobs';
export const WORKSPACE_RECORD_KEY = 'cms_envelope_v1';

export const STORAGE_KEYS = {
  /** Legacy localStorage keys checked once for non-destructive migration to IndexedDB. */
  legacyV2: 'azmeel_travels_cms_v2',
  legacyV1: 'azmeel_travels_cms_v1',
  /** Lightweight browser-only UI preferences (never content or base64 media). */
  prefs: 'azmeel_prefs_v1',
} as const;

export const ASSISTANT_MODEL_ID = 'gemini-3.5-flash-lite';
export const ASSISTANT_THINKING_LEVEL = 'low';
export const MAX_CHAT_MESSAGE_CHARS = 600;
export const MAX_CHAT_HISTORY_TURNS = 6;
export const MAX_CHAT_HISTORY_CHARS = 800;

export const IDB_MEDIA_PREFIX = 'idb-media://';

export const DEMO_MODE_DISCLAIMER =
  'CMS Demonstration Mode runs locally inside this browser using IndexedDB. Changes and inquiries are not shared across devices or users, and this mode is not production authentication.';

/**
 * Controls whether the browser-local CMS Demonstration Mode is accessible.
 * Defaults to enabled for client demonstration unless explicitly set to "false".
 */
export function isDemoModeEnabled(): boolean {
  const raw = import.meta.env.VITE_ENABLE_DEMO_CMS;
  if (typeof raw === 'string' && raw.trim().toLowerCase() === 'false') {
    return false;
  }
  return true;
}

export interface ClientPreferences {
  demoNoticeAcknowledged?: boolean;
  migratedFromLocalStorage?: boolean;
}

export function readClientPreferences(): ClientPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.prefs);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as ClientPreferences) : {};
  } catch {
    return {};
  }
}

export function writeClientPreferences(patch: Partial<ClientPreferences>): void {
  try {
    const next = { ...readClientPreferences(), ...patch };
    window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(next));
  } catch {
    // Preference storage failure is non-fatal
  }
}
