import { useEffect, useState } from 'react';
import { IDB_MEDIA_PREFIX, MEDIA_BLOB_STORE } from '../config/appConfig';
import { blobToDataUrl, dataUrlToBlob } from '../utils/imageCompression';
import { ExportedMediaEntry } from './ContentRepository';
import { idbRequestToPromise, openAzmeelDb, txComplete } from './azmeelDb';

interface StoredMediaBlobRecord {
  id: string;
  mime: string;
  blob: Blob;
  updatedAt: string;
}

const objectUrlCache = new Map<string, string>();
const inflightLookups = new Map<string, Promise<string | null>>();

export function isIndexedDbMediaRef(url?: string): boolean {
  return Boolean(url && url.startsWith(IDB_MEDIA_PREFIX));
}

export function extractMediaBlobId(url: string): string {
  return url.slice(IDB_MEDIA_PREFIX.length);
}

export function toIndexedDbMediaRef(blobId: string): string {
  return `${IDB_MEDIA_PREFIX}${blobId}`;
}

export async function saveMediaBlob(blobId: string, blob: Blob, mime = blob.type || 'image/jpeg'): Promise<string> {
  const db = await openAzmeelDb();
  const tx = db.transaction(MEDIA_BLOB_STORE, 'readwrite');
  const store = tx.objectStore(MEDIA_BLOB_STORE);
  const record: StoredMediaBlobRecord = {
    id: blobId,
    mime,
    blob,
    updatedAt: new Date().toISOString(),
  };
  store.put(record);
  await txComplete(tx);

  revokeMediaObjectUrl(blobId);
  const objectUrl = URL.createObjectURL(blob);
  objectUrlCache.set(blobId, objectUrl);
  return toIndexedDbMediaRef(blobId);
}

export async function getMediaBlobObjectUrl(blobId: string): Promise<string | null> {
  const cached = objectUrlCache.get(blobId);
  if (cached) return cached;

  const existing = inflightLookups.get(blobId);
  if (existing) return existing;

  const lookup = (async () => {
    try {
      const db = await openAzmeelDb();
      const tx = db.transaction(MEDIA_BLOB_STORE, 'readonly');
      const record = await idbRequestToPromise<StoredMediaBlobRecord | undefined>(
        tx.objectStore(MEDIA_BLOB_STORE).get(blobId)
      );
      if (!record || !(record.blob instanceof Blob)) return null;
      const objectUrl = URL.createObjectURL(record.blob);
      objectUrlCache.set(blobId, objectUrl);
      return objectUrl;
    } catch {
      return null;
    } finally {
      inflightLookups.delete(blobId);
    }
  })();

  inflightLookups.set(blobId, lookup);
  return lookup;
}

export async function deleteMediaBlob(blobId: string): Promise<void> {
  revokeMediaObjectUrl(blobId);
  try {
    const db = await openAzmeelDb();
    const tx = db.transaction(MEDIA_BLOB_STORE, 'readwrite');
    tx.objectStore(MEDIA_BLOB_STORE).delete(blobId);
    await txComplete(tx);
  } catch {
    // Non-fatal cleanup error if DB is unavailable
  }
}

export function revokeMediaObjectUrl(blobId: string): void {
  const cached = objectUrlCache.get(blobId);
  if (cached) {
    URL.revokeObjectURL(cached);
    objectUrlCache.delete(blobId);
  }
}

export async function exportAllMediaBlobs(): Promise<Record<string, ExportedMediaEntry>> {
  const db = await openAzmeelDb();
  const tx = db.transaction(MEDIA_BLOB_STORE, 'readonly');
  const records = await idbRequestToPromise<StoredMediaBlobRecord[]>(
    tx.objectStore(MEDIA_BLOB_STORE).getAll()
  );
  const out: Record<string, ExportedMediaEntry> = {};
  for (const rec of records) {
    if (rec && rec.id && rec.blob instanceof Blob) {
      out[rec.id] = {
        mime: rec.mime || rec.blob.type || 'image/jpeg',
        dataUrl: await blobToDataUrl(rec.blob),
        updatedAt: rec.updatedAt || new Date().toISOString(),
      };
    }
  }
  return out;
}

export async function importMediaBlobs(
  entries: Record<string, { mime: string; dataUrl: string; updatedAt?: string }>
): Promise<void> {
  const pairs = Object.entries(entries).filter(
    ([id, val]) => Boolean(id) && val && typeof val.dataUrl === 'string' && val.dataUrl.startsWith('data:image/')
  );
  if (pairs.length === 0) return;

  const db = await openAzmeelDb();
  const tx = db.transaction(MEDIA_BLOB_STORE, 'readwrite');
  const store = tx.objectStore(MEDIA_BLOB_STORE);
  for (const [id, val] of pairs) {
    try {
      const blob = dataUrlToBlob(val.dataUrl);
      revokeMediaObjectUrl(id);
      store.put({
        id,
        mime: val.mime || blob.type || 'image/jpeg',
        blob,
        updatedAt: val.updatedAt || new Date().toISOString(),
      } satisfies StoredMediaBlobRecord);
    } catch {
      // Skip malformed individual blob while restoring valid entries
    }
  }
  await txComplete(tx);
}

/**
 * Resolves `idb-media://<id>` references to live browser object URLs while
 * passing normal `/images/...` and `https://...` URLs through synchronously.
 */
export function useResolvedMediaUrl(src?: string): { url: string | undefined; resolving: boolean; missing: boolean } {
  const isIdb = isIndexedDbMediaRef(src);
  const [resolved, setResolved] = useState<string | undefined>(() => {
    if (!src) return undefined;
    if (!isIdb) return src;
    return objectUrlCache.get(extractMediaBlobId(src));
  });
  const [resolving, setResolving] = useState<boolean>(() => {
    if (!src || !isIdb) return false;
    return !objectUrlCache.has(extractMediaBlobId(src));
  });
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!src) {
      setResolved(undefined);
      setResolving(false);
      setMissing(false);
      return;
    }
    if (!isIndexedDbMediaRef(src)) {
      setResolved(src);
      setResolving(false);
      setMissing(false);
      return;
    }

    const blobId = extractMediaBlobId(src);
    const cached = objectUrlCache.get(blobId);
    if (cached) {
      setResolved(cached);
      setResolving(false);
      setMissing(false);
      return;
    }

    let cancelled = false;
    setResolving(true);
    setMissing(false);
    getMediaBlobObjectUrl(blobId).then((url) => {
      if (cancelled) return;
      if (url) {
        setResolved(url);
        setMissing(false);
      } else {
        setResolved(undefined);
        setMissing(true);
      }
      setResolving(false);
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return { url: resolved, resolving, missing };
}
