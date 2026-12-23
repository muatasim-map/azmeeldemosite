# Supabase Migration Roadmap (Post-Demo)

This application is structured around clear repository boundaries so moving from browser-local IndexedDB to Supabase does **not** require rewriting screens or the chatbot UI.

## What Replaces What
| Current (Demo Export) | Future (Production Supabase) |
| --- | --- |
| `IndexedDbRepository` (`src/repositories/IndexedDbRepository.ts`) | `SupabaseRepository` implementing the same `ContentRepository` interface |
| `mediaBlobStore.ts` (`idb-media://`) | Supabase Storage public bucket (`travel-media`) returning HTTPS URLs |
| `CmsDemoGate.tsx` (`VITE_ENABLE_DEMO_CMS`) | Supabase Auth login + role check (`admin` / `editor`) |
| `sanitizePublishedSnapshot(body.knowledge)` in `chatHandler.ts` | Server-side `SupabaseKnowledgeProvider` querying published Postgres views |
| Local `InquiryRecord[]` in IndexedDB | `inquiries` table with public `INSERT` and authenticated advisor `SELECT`/`UPDATE`/`DELETE` RLS |
| Best-effort in-memory `AssistantRateLimiter` | Upstash Redis / Vercel KV or Postgres-backed rate limit table |

## Recommended Migration Order
1. Provision Supabase project and define tables for `packages`, `itinerary_days`, `hero_campaigns`, `homepage_sections`, `travel_services`, `destinations`, `offers`, `guides`, `nav_items`, `media_assets`, `site_settings`, `publish_history`, and `inquiries`.
2. Enable Row-Level Security (RLS): anonymous read on `status = 'Published'` rows only; full write only for authenticated staff roles.
3. Add a one-time seed/import script consuming the JSON exported from **Portable Workspace & Media Backup**.
4. Implement `SupabaseRepository` and swap it inside `StoreContext.tsx`.
5. Replace `CmsDemoGate` with Supabase Auth session handling and remove client-sent `knowledge` from `TravelAssistantWidget` once server retrieval is live.
