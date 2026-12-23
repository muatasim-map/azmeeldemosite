import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type {
  AssistantKnowledgeCategories,
  ChatLanguagePref,
  ChatTurnInput,
  PublishedCampaignKnowledge,
  PublishedDestinationKnowledge,
  PublishedGuideKnowledge,
  PublishedKnowledgeSnapshot,
  PublishedOfferKnowledge,
  PublishedPackageKnowledge,
  PublishedServiceKnowledge,
} from '../../src/assistant/types';
import {
  classifyGeminiError,
  isGeminiConfigured,
  streamAssistantReply,
} from './geminiService.ts';
import { AssistantRateLimiter } from './rateLimiter.ts';

const MAX_MESSAGE_CHARS = 600;
const MAX_HISTORY_TURNS = 6;
const MAX_HISTORY_CHARS = 800;
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_PACKAGES = 25;
const MAX_DESTINATIONS = 25;
const MAX_SERVICES = 12;
const MAX_OFFERS = 15;
const MAX_CAMPAIGNS = 10;
const MAX_GUIDES = 15;

// Best-effort in-memory limiter (per serverless instance / local process only; not distributed across Vercel replicas).
const assistantLimiter = new AssistantRateLimiter();

export type NodeHttpRequest = IncomingMessage & {
  method?: string;
  body?: unknown;
  headers: IncomingMessage['headers'];
};

export type NodeHttpResponse = ServerResponse & {
  status?: (code: number) => NodeHttpResponse;
  json?: (payload: unknown) => void;
  flushHeaders?: () => void;
};

export function isAssistantEnabled(): boolean {
  const raw = process.env.AI_ASSISTANT_ENABLED;
  if (typeof raw === 'string' && raw.trim().toLowerCase() === 'false') {
    return false;
  }
  return true;
}

function sendJson(res: NodeHttpResponse, statusCode: number, payload: unknown): void {
  if (res.writableEnded) return;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function writeSse(res: NodeHttpResponse, event: string, data: unknown): void {
  if (res.writableEnded) return;
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function str(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function safeCardImage(val: unknown): string {
  const raw = str(val, 400);
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  if (raw.startsWith('https://') || raw.startsWith('http://')) return raw;
  // Never echo browser-only idb-media:// or arbitrary data URLs from server responses
  return '';
}

function strList(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => str(item, maxLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function num(val: unknown, fallback = 0, max = 10_000_000): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(n, max);
}

function sanitizeLanguagePref(val: unknown): ChatLanguagePref {
  if (val === 'en' || val === 'ar') return val;
  return 'auto';
}

function sanitizeHistory(raw: unknown): ChatTurnInput[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(-MAX_HISTORY_TURNS)
    .filter(
      (item): item is { role: 'user' | 'assistant'; text: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as { role?: unknown }).role === 'user' || (item as { role?: unknown }).role === 'assistant') &&
        typeof (item as { text?: unknown }).text === 'string'
    )
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, MAX_HISTORY_CHARS),
    }))
    .filter((item) => item.text.length > 0);
}

/**
 * Strictly bounds and sanitizes the client-supplied published catalog snapshot used in Demo Mode.
 * NOTE: Client-supplied snapshots are untrusted; production Supabase deployment will replace this
 * with server-side authoritative database retrieval.
 */
function sanitizePublishedSnapshot(raw: unknown): PublishedKnowledgeSnapshot {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawCats = obj.allowedCategories && typeof obj.allowedCategories === 'object'
    ? (obj.allowedCategories as Record<string, unknown>)
    : {};

  const allowedCategories: AssistantKnowledgeCategories = {
    packages: rawCats.packages !== false,
    cruises: rawCats.cruises !== false,
    destinations: rawCats.destinations !== false,
    services: rawCats.services !== false,
    offers: rawCats.offers !== false,
    guides: rawCats.guides !== false,
    faqs: rawCats.faqs !== false,
    contact: rawCats.contact !== false,
  };

  const packages: PublishedPackageKnowledge[] = Array.isArray(obj.packages)
    ? obj.packages
        .slice(0, MAX_PACKAGES)
        .filter((p): p is Record<string, unknown> => Boolean(p) && typeof p === 'object')
        .map((p) => ({
          id: str(p.id, 80),
          slug: str(p.slug, 100),
          title: str(p.title, 160),
          destination: str(p.destination, 120),
          country: str(p.country, 80),
          region: str(p.region, 60),
          collection: str(p.collection, 60),
          nights: Math.round(num(p.nights, 0, 60)),
          days: Math.round(num(p.days, 0, 61)),
          startingPriceSAR: num(p.startingPriceSAR, 0, 1_000_000),
          showPrice: p.showPrice !== false,
          priceNote: str(p.priceNote, 120),
          departureCity: str(p.departureCity, 80),
          bestSeason: str(p.bestSeason, 120),
          coverImage: safeCardImage(p.coverImage),
          summary: str(p.summary, 400),
          overview: str(p.overview, 600),
          highlights: strList(p.highlights, 8, 160),
          itinerary: Array.isArray(p.itinerary)
            ? p.itinerary
                .slice(0, 14)
                .filter((d): d is Record<string, unknown> => Boolean(d) && typeof d === 'object')
                .map((d) => ({
                  dayNumber: Math.round(num(d.dayNumber, 1, 30)),
                  title: str(d.title, 140),
                  location: str(d.location, 100),
                  description: str(d.description, 320),
                  activities: strList(d.activities, 5, 100),
                  meals: str(d.meals, 80) || undefined,
                  transport: str(d.transport, 80) || undefined,
                  stay: str(d.stay, 100) || undefined,
                }))
            : [],
          inclusions: strList(p.inclusions, 10, 140),
          exclusions: strList(p.exclusions, 10, 140),
          visaNote: str(p.visaNote, 240),
          flightNote: str(p.flightNote, 240),
          hotelSummary: str(p.hotelSummary, 160),
          transportSummary: str(p.transportSummary, 160),
          isCruise: Boolean(p.isCruise),
          cruiseLine: str(p.cruiseLine, 100) || undefined,
          embarkationPort: str(p.embarkationPort, 100) || undefined,
          cabinCategory: str(p.cabinCategory, 100) || undefined,
          featured: Boolean(p.featured),
        }))
        .filter((p) => p.id.length > 0 && p.title.length > 0)
    : [];

  const destinations: PublishedDestinationKnowledge[] = Array.isArray(obj.destinations)
    ? obj.destinations
        .slice(0, MAX_DESTINATIONS)
        .filter((d): d is Record<string, unknown> => Boolean(d) && typeof d === 'object')
        .map((d) => ({
          id: str(d.id, 80),
          slug: str(d.slug, 100),
          name: str(d.name, 100),
          country: str(d.country, 80),
          region: str(d.region, 60),
          heroImage: safeCardImage(d.heroImage),
          tagline: str(d.tagline, 200),
          overview: str(d.overview, 500),
          flightDuration: str(d.flightDuration, 80),
          currency: str(d.currency, 60),
          language: str(d.language, 80),
          bestMonths: str(d.bestMonths, 120),
          visaSummary: str(d.visaSummary, 240),
          isTopCity: Boolean(d.isTopCity),
          topCityOrder: d.topCityOrder !== undefined ? Math.round(num(d.topCityOrder, 99, 99)) : undefined,
          whyVisit: strList(d.whyVisit, 4, 200),
          neighborhoods: Array.isArray(d.neighborhoods)
            ? d.neighborhoods
                .slice(0, 4)
                .filter((n): n is Record<string, unknown> => Boolean(n) && typeof n === 'object')
                .map((n) => ({ name: str(n.name, 80), bestFor: str(n.bestFor, 120) }))
            : [],
          attractions: Array.isArray(d.attractions)
            ? d.attractions
                .slice(0, 5)
                .filter((a): a is Record<string, unknown> => Boolean(a) && typeof a === 'object')
                .map((a) => ({
                  name: str(a.name, 100),
                  district: str(a.district, 80),
                  duration: str(a.duration, 60),
                }))
            : [],
          experiences: strList(d.experiences, 5, 120),
        }))
        .filter((d) => d.id.length > 0 && d.name.length > 0)
    : [];

  const services: PublishedServiceKnowledge[] = Array.isArray(obj.services)
    ? obj.services
        .slice(0, MAX_SERVICES)
        .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
        .map((s) => ({
          id: str(s.id, 80),
          slug: str(s.slug, 100),
          name: str(s.name, 120),
          shortTitle: str(s.shortTitle, 80),
          heroHeadline: str(s.heroHeadline, 180),
          heroSubtitle: str(s.heroSubtitle, 280),
          introBody: str(s.introBody, 450),
          editorialNotice: str(s.editorialNotice, 240) || undefined,
          categories: Array.isArray(s.categories)
            ? s.categories
                .slice(0, 5)
                .filter((c): c is Record<string, unknown> => Boolean(c) && typeof c === 'object')
                .map((c) => ({ title: str(c.title, 100), description: str(c.description, 200) }))
            : [],
          offerings: Array.isArray(s.offerings)
            ? s.offerings
                .slice(0, 4)
                .filter((o): o is Record<string, unknown> => Boolean(o) && typeof o === 'object')
                .map((o) => ({
                  title: str(o.title, 100),
                  meta: str(o.meta, 80),
                  priceHint: str(o.priceHint, 80),
                  detail: str(o.detail, 200),
                }))
            : [],
          checklistItems: Array.isArray(s.checklistItems)
            ? s.checklistItems
                .slice(0, 8)
                .filter((c): c is Record<string, unknown> => Boolean(c) && typeof c === 'object')
                .map((c) => ({
                  title: str(c.title, 100),
                  category: str(c.category, 60),
                  required: Boolean(c.required),
                  note: str(c.note, 160),
                }))
            : [],
          faqs: Array.isArray(s.faqs)
            ? s.faqs
                .slice(0, 6)
                .filter((f): f is Record<string, unknown> => Boolean(f) && typeof f === 'object')
                .map((f) => ({ question: str(f.question, 160), answer: str(f.answer, 320) }))
            : [],
        }))
        .filter((s) => s.id.length > 0 && s.name.length > 0)
    : [];

  const offers: PublishedOfferKnowledge[] = Array.isArray(obj.offers)
    ? obj.offers
        .slice(0, MAX_OFFERS)
        .filter((o): o is Record<string, unknown> => Boolean(o) && typeof o === 'object')
        .map((o) => ({
          id: str(o.id, 80),
          title: str(o.title, 120),
          subtitle: str(o.subtitle, 200),
          priceHint: str(o.priceHint, 80),
          badge: str(o.badge, 50) || undefined,
          targetScreen: str(o.targetScreen, 50),
          targetParam: str(o.targetParam, 100) || undefined,
        }))
    : [];

  const campaigns: PublishedCampaignKnowledge[] = Array.isArray(obj.campaigns)
    ? obj.campaigns
        .slice(0, MAX_CAMPAIGNS)
        .filter((c): c is Record<string, unknown> => Boolean(c) && typeof c === 'object')
        .map((c) => ({
          id: str(c.id, 80),
          name: str(c.name, 100),
          headline: str(c.headline, 160),
          subtitle: str(c.subtitle, 240),
          badgeText: str(c.badgeText, 50) || undefined,
          startDate: str(c.startDate, 30),
          endDate: str(c.endDate, 30),
        }))
    : [];

  const guides: PublishedGuideKnowledge[] = Array.isArray(obj.guides)
    ? obj.guides
        .slice(0, MAX_GUIDES)
        .filter((g): g is Record<string, unknown> => Boolean(g) && typeof g === 'object')
        .map((g) => ({
          id: str(g.id, 80),
          title: str(g.title, 160),
          category: str(g.category, 60),
          readTime: str(g.readTime, 40),
          summary: str(g.summary, 280),
          relatedDestinationSlug: str(g.relatedDestinationSlug, 100) || undefined,
        }))
    : [];

  const rawContact = obj.contact && typeof obj.contact === 'object' ? (obj.contact as Record<string, unknown>) : null;
  const contact = rawContact
    ? {
        brandName: str(rawContact.brandName, 100),
        officeCities: str(rawContact.officeCities, 120),
        hours: str(rawContact.hours, 120),
        phone: str(rawContact.phone, 60),
        whatsapp: str(rawContact.whatsapp, 60),
        email: str(rawContact.email, 120),
      }
    : undefined;

  return {
    packages,
    destinations,
    services,
    offers,
    campaigns,
    guides,
    contact,
    allowedCategories,
    handoffMessage:
      str(obj.handoffMessage, 280) ||
      'For live airline availability, final quotes, or booking confirmation, our travel consultants are ready to assist you.',
    displayName: str(obj.displayName, 60) || 'Azmeel AI',
  };
}

function getClientKey(req: NodeHttpRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  const firstIp = typeof fwd === 'string' ? fwd.split(',')[0].trim() : req.socket?.remoteAddress || 'unknown';
  return firstIp || 'unknown';
}

export async function parseRequestBody(req: NodeHttpRequest): Promise<Record<string, unknown> | null> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    const maxBytes = 1024 * 1024; // 1 MB hard cap
    req.on('data', (chunk: Buffer | string) => {
      raw += chunk.toString();
      if (raw.length > maxBytes) {
        req.destroy();
        resolve(null);
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(raw) as Record<string, unknown>);
      } catch {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}

export function handleAssistantHealth(_req: NodeHttpRequest, res: NodeHttpResponse): void {
  sendJson(res, 200, {
    configured: isGeminiConfigured(),
    enabled: isAssistantEnabled(),
    model: 'gemini-3.5-flash-lite',
    thinkingLevel: 'low',
    mode: 'demo-client-context',
  });
}

export async function handleAssistantChat(req: NodeHttpRequest, res: NodeHttpResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' });
    return;
  }

  const body = await parseRequestBody(req);
  const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!rawMessage) {
    sendJson(res, 400, { error: 'Message cannot be empty.', code: 'EMPTY_MESSAGE' });
    return;
  }
  if (rawMessage.length > MAX_MESSAGE_CHARS) {
    sendJson(res, 400, {
      error: `Please keep messages under ${MAX_MESSAGE_CHARS} characters.`,
      code: 'MESSAGE_TOO_LONG',
    });
    return;
  }

  if (!isAssistantEnabled()) {
    sendJson(res, 503, {
      error: 'The AI Travel Assistant is currently disabled in this deployment. Please contact our travel desk via WhatsApp or phone.',
      code: 'DISABLED',
    });
    return;
  }

  if (!isGeminiConfigured()) {
    sendJson(res, 503, {
      error: 'The AI Travel Assistant is not configured yet (missing GEMINI_API_KEY). You can still explore packages or contact our travel desk via WhatsApp or phone.',
      code: 'NOT_CONFIGURED',
    });
    return;
  }

  const clientKey = getClientKey(req);
  const fingerprint = crypto
    .createHash('sha256')
    .update(`${clientKey}::${rawMessage.toLowerCase()}`)
    .digest('hex')
    .slice(0, 24);

  const check = assistantLimiter.checkAndAcquire(clientKey, fingerprint);
  if (!check.allowed) {
    if (check.retryAfterSec) res.setHeader('Retry-After', String(check.retryAfterSec));
    sendJson(res, check.status || 429, {
      error: check.reason || 'Rate limit reached. Please try again shortly.',
      code: check.status === 409 ? 'DUPLICATE_IN_FLIGHT' : 'RATE_LIMITED',
    });
    return;
  }

  const history = sanitizeHistory(body?.history);
  const languagePref = sanitizeLanguagePref(body?.languagePref);
  const snapshot = sanitizePublishedSnapshot(body?.knowledge);
  const rawCtx = body?.pageContext && typeof body.pageContext === 'object' ? (body.pageContext as Record<string, unknown>) : null;
  const pageContext =
    rawCtx && typeof rawCtx.screen === 'string'
      ? {
          screen: str(rawCtx.screen, 40),
          label: typeof rawCtx.label === 'string' ? str(rawCtx.label, 120) : undefined,
          param: typeof rawCtx.param === 'string' ? str(rawCtx.param, 80) : undefined,
        }
      : undefined;

  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort(), REQUEST_TIMEOUT_MS);

  let released = false;
  const cleanup = () => {
    clearTimeout(timeout);
    if (!released) {
      released = true;
      assistantLimiter.release(fingerprint);
    }
  };

  req.on('close', () => {
    if (!res.writableEnded) abortController.abort();
    cleanup();
  });

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  try {
    await streamAssistantReply({
      message: rawMessage,
      history,
      languagePref,
      snapshot,
      pageContext,
      signal: abortController.signal,
      onDelta: (chunk) => {
        writeSse(res, 'delta', { text: chunk });
      },
      onMeta: (meta) => {
        writeSse(res, 'meta', meta);
      },
    });
    writeSse(res, 'done', { ok: true });
  } catch (err) {
    const classified = classifyGeminiError(err);
    writeSse(res, 'error', { error: classified.message, code: classified.code });
  } finally {
    cleanup();
    if (!res.writableEnded) res.end();
  }
}
