# Development Status

## Completed Scope
- All **14 canonical screens** implemented (`A01`–`A07` public portal, `C01`–`C07` CMS workspace).
- Full CMS editors wired to async IndexedDB persistence with strict draft vs. published isolation and publish history log.
- Compressed browser media uploads stored as binary blobs in IndexedDB (`media_blobs`) with portable backup export/import.
- **Azmeel AI Travel Assistant** integrated with `@google/genai` (`gemini-3.5-flash-lite`, `thinking_level: 'low'`, SSE streaming, EN/AR auto-switch, validated recommendation cards).
- Vercel-compatible stateless serverless API handlers (`api/assistant/health.ts`, `api/assistant/chat.ts`) sharing `server/assistant/chatHandler.ts` with local `server.ts`.
- Duplicate `src/assets/` (~9.5 MB) and obsolete server disk persistence/auth files removed.
- CMS screens and `TravelAssistantWidget` lazy-loaded with `ErrorBoundary` recovery and dynamic `noindex` robots meta on CMS routes.

## Known Demo Limitations
- CMS edits, uploaded images, and inquiry records live **only inside the current browser's IndexedDB** (no cross-device sync or multi-user sharing).
- CMS Demonstration Mode is **not** production security or authentication. Set `VITE_ENABLE_DEMO_CMS=false` on public-only previews if desired.
- Client-supplied published catalog context is sent to `/api/assistant/chat` during Demo Mode; it is strictly sanitized and bounded server-side, but production deployments should use authoritative server-side retrieval from Supabase.
- Rate limiting in `server/assistant/rateLimiter.ts` is in-memory per instance (best-effort only, not distributed).
- `GEMINI_API_KEY` must be configured in `.env` (local) or Vercel Environment Variables for live AI replies. Without it, the endpoint truthfully returns `503 NOT_CONFIGURED`.

## Planned Next Phase
- Post-approval migration to **Supabase** (Postgres, Auth with RLS, Storage, authoritative server-side AI catalog retrieval). See [`docs/SUPABASE_MIGRATION.md`](./SUPABASE_MIGRATION.md).
