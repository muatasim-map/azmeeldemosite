# Azmeel Travels — Agent & Engineering Guide

## Project Scope
- **Public Portal (`A01`–`A07`)**: Home, Holiday Packages Listing, Package Detail, Service Detail, Customized Holidays, Destination Discovery, Destination Detail.
- **CMS Demonstration Mode (`C01`–`C07`)**: Dashboard, Homepage Manager, Hero Banners, Content Manager (packages, cruises, services, destinations, Top 10 cities, offers, collections, travel guides, media library, inquiries CRM), Package/Itinerary Editor, Service Page Editor, Settings & AI Assistant.
- **AI Travel Assistant**: Floating bottom-right widget (`TravelAssistantWidget.tsx`), streaming SSE via `gemini-3.5-flash-lite` (`thinking_level: 'low'`), English/Arabic auto-detection.

## Strict Architecture Rules (Demo / Export Phase)
1. **No external database yet**: Do not add Firebase, Supabase, or PostgreSQL during this phase.
2. **No server disk writes or in-memory auth**: Serverless functions must stay stateless.
3. **Persistence**:
   - Structured workspace state & inquiries live in IndexedDB (`azmeel_travels_db`, store `workspace`).
   - Uploaded images are compressed to JPEG `Blob`s and stored in IndexedDB (`media_blobs`), referenced via `idb-media://<id>` and resolved by `useResolvedMediaUrl` in `SmartImage.tsx`.
   - `localStorage` holds only lightweight preferences (`azmeel_prefs_v1`).
4. **Secrets & AI**:
   - Read `GEMINI_API_KEY` exclusively server-side (`server/assistant/geminiService.ts`). Never use `VITE_GEMINI_API_KEY` or browser storage.
   - Return truthful `503 NOT_CONFIGURED` / `503 DISABLED` when unavailable; never simulate AI responses.
5. **Draft vs. Published Separation**:
   - Public screens (`A01`–`A07`) read `publicState` exclusively.
   - CMS editors mutate `state` (draft) and promote to `publicState` only on explicit **Publish Changes**.
6. **Code Quality**:
   - Keep zero `any` types and zero raw HTML injection (`dangerouslySetInnerHTML`).
   - Lazy-load CMS screens and `TravelAssistantWidget` to keep the public bundle fast.
   - Run `npm run lint` (`tsc --noEmit`) and `npm run build` before committing changes.
