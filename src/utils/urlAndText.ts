/**
 * Shared pure utility helpers for URL validation, text normalization,
 * CSV formula sanitization, and safe cloning across public and CMS modules.
 */

export function deepClone<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function safeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function safeImageUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  if (trimmed.startsWith('idb-media://')) return trimmed;
  if (trimmed.startsWith('data:image/')) return trimmed;
  return safeExternalUrl(trimmed);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) before CSV quoting.
 */
export function sanitizeCsvCell(raw: string | number | undefined | null): string {
  const str = String(raw ?? '');
  const trimmedLeading = str.replace(/^[\t\r\n ]+/, '');
  const needsPrefix = /^[=+\-@\t\r]/.test(trimmedLeading);
  const safe = needsPrefix ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function formatIsoDate(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function formatDateTimeLabel(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().slice(0, 16).replace('T', ' ');
}

export function makeEntityId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now()}-${rand}`;
}
