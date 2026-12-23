interface RateBucket {
  timestamps: number[];
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;
const DAILY_GLOBAL_CAP = 500;
const DUPLICATE_COOLDOWN_MS = 4_000;

export class AssistantRateLimiter {
  private buckets = new Map<string, RateBucket>();
  private inFlight = new Set<string>();
  private recentHashes = new Map<string, number>();
  private dailyCount = 0;
  private dailyKey = todayKey();

  checkAndAcquire(clientKey: string, requestFingerprint: string): {
    allowed: boolean;
    reason?: string;
    status?: number;
    retryAfterSec?: number;
  } {
    const now = Date.now();
    this.rollDayIfNeeded();
    this.prune(now);

    if (this.dailyCount >= DAILY_GLOBAL_CAP) {
      return {
        allowed: false,
        status: 429,
        reason: 'Daily assistant usage limit reached. Please contact our travel desk directly via WhatsApp or phone.',
        retryAfterSec: 3600,
      };
    }

    const bucket = this.buckets.get(clientKey) ?? { timestamps: [] };
    const recent = bucket.timestamps.filter((t) => now - t < WINDOW_MS);
    if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
      return {
        allowed: false,
        status: 429,
        reason: `Too many messages sent quickly. Please wait ${retryAfterSec} seconds and try again.`,
        retryAfterSec,
      };
    }

    if (this.inFlight.has(requestFingerprint)) {
      return {
        allowed: false,
        status: 409,
        reason: 'Your previous message is still being answered. Please wait a moment.',
      };
    }

    const lastSentAt = this.recentHashes.get(requestFingerprint);
    if (lastSentAt && now - lastSentAt < DUPLICATE_COOLDOWN_MS) {
      return {
        allowed: false,
        status: 429,
        reason: 'Duplicate message detected. Please wait a moment before resending.',
        retryAfterSec: Math.ceil((DUPLICATE_COOLDOWN_MS - (now - lastSentAt)) / 1000),
      };
    }

    recent.push(now);
    this.buckets.set(clientKey, { timestamps: recent });
    this.inFlight.add(requestFingerprint);
    this.recentHashes.set(requestFingerprint, now);
    this.dailyCount += 1;

    return { allowed: true };
  }

  release(requestFingerprint: string): void {
    this.inFlight.delete(requestFingerprint);
  }

  private rollDayIfNeeded(): void {
    const current = todayKey();
    if (current !== this.dailyKey) {
      this.dailyKey = current;
      this.dailyCount = 0;
    }
  }

  private prune(now: number): void {
    if (this.buckets.size > 500) {
      for (const [key, bucket] of this.buckets.entries()) {
        const active = bucket.timestamps.filter((t) => now - t < WINDOW_MS);
        if (active.length === 0) this.buckets.delete(key);
        else bucket.timestamps = active;
      }
    }
    if (this.recentHashes.size > 500) {
      for (const [key, ts] of this.recentHashes.entries()) {
        if (now - ts >= DUPLICATE_COOLDOWN_MS) this.recentHashes.delete(key);
      }
    }
  }
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}
