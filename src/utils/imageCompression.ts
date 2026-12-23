export interface CompressedImageBlobResult {
  blob: Blob;
  mime: string;
  width: number;
  height: number;
  approxBytes: number;
}

const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.78;
const FALLBACK_JPEG_QUALITY = 0.56;
const TARGET_MAX_BYTES = 500 * 1024;
const HARD_MAX_BYTES = 1500 * 1024; // 1.5 MB guardrail per compressed uploaded asset

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not encode the compressed image.'));
          return;
        }
        resolve(blob);
      },
      mime,
      quality
    );
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error('Could not decode the selected image.'));
    img.onload = () => resolve(img);
    img.src = src;
  });
}

/**
 * Compresses a user-selected image file into a JPEG Blob suitable for IndexedDB storage.
 * Keeps browser quota usage predictable without storing base64 strings inside localStorage.
 */
export async function compressImageFileToBlob(file: File): Promise<CompressedImageBlobResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Please select an image smaller than 12 MB.');
  }

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(dataUrl);

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image compression is not supported in this browser.');
  }
  // Fill white background so transparent PNGs convert cleanly to JPEG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let blob = await canvasToBlob(canvas, 'image/jpeg', JPEG_QUALITY);
  if (blob.size > TARGET_MAX_BYTES) {
    blob = await canvasToBlob(canvas, 'image/jpeg', FALLBACK_JPEG_QUALITY);
  }
  if (blob.size > HARD_MAX_BYTES) {
    throw new Error('Image is still too large for local browser storage. Try a smaller photo or paste an image URL.');
  }

  return {
    blob,
    mime: blob.type || 'image/jpeg',
    width,
    height,
    approxBytes: blob.size,
  };
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to encode stored media blob.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('Invalid media data URL.');
  }
  const header = dataUrl.slice(0, commaIdx);
  const base64 = dataUrl.slice(commaIdx + 1);
  const mimeMatch = header.match(/data:([^;]+)/);
  const mime = mimeMatch?.[1] || 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}
