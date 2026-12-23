# Azmeel Travels / Flyazmeel

Commercial travel portal (`A01`–`A07`), integrated browser-local CMS Demonstration Mode (`C01`–`C07`), and **Azmeel AI Travel Assistant** (`gemini-3.5-flash-lite`, streaming SSE, English/Arabic).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide icons
- **Demo Persistence:** Browser **IndexedDB** (`azmeel_travels_db`) for structured content, publish history, inquiries, and compressed uploaded media blobs (`idb-media://<id>`)
- **Preferences:** `localStorage` (`azmeel_prefs_v1`) for lightweight UI flags only
- **AI Endpoint:** Stateless Node.js API handlers (`api/assistant/chat.ts`, `api/assistant/health.ts`) powered by `@google/genai` Interactions API using `gemini-3.5-flash-lite` (`thinking_level: 'low'`)

## Quick Start

```bash
npm install
cp .env.example .env
# Add your real GEMINI_API_KEY inside .env (optional for UI preview)
npm run dev
```

Open `http://localhost:3000`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Vite + Express local dev server with `/api/assistant/*` routes |
| `npm run dev:ui` | Run Vite frontend only (API endpoints unavailable) |
| `npm run lint` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run typecheck` | Alias for `tsc --noEmit` |
| `npm run build` | Build production SPA bundle into `dist/` |
| `npm run preview` | Preview built `dist/` bundle |

## Important Demo Limitations

- **Local Browser Persistence:** In this client demonstration phase, all CMS edits, uploaded images, publish history, and inquiry submissions are stored inside the visitor's own browser (**IndexedDB**). They do not sync across devices or users.
- **No Production Auth:** CMS Demonstration Mode (`VITE_ENABLE_DEMO_CMS !== 'false'`) is a local demo preview, **not** secure production authentication. Do not enter sensitive customer documents or payment information.
- **Portable Backups:** Use **CMS → Website Settings → Branding & General → Portable Workspace & Media Backup** to export or import a versioned JSON bundle including compressed uploaded media blobs.
- **AI Context Boundary:** Because there is no database yet, the assistant widget sends a sanitized published-only catalog snapshot to `/api/assistant/chat`. Drafts, archived records, and inquiries are excluded on the client and bounded server-side.
- **API Rate Limiting:** In-memory rate limiting is per-process / per serverless instance only (best-effort, not distributed).

## Documentation

- [`AGENTS.md`](./AGENTS.md) — Engineering conventions and architectural rules
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — System and folder architecture
- [`docs/DATA_MODEL.md`](./docs/DATA_MODEL.md) — Content types, IndexedDB schema, and backup format
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — Step-by-step export, GitHub, and Vercel deployment guide
- [`docs/DEVELOPMENT_STATUS.md`](./docs/DEVELOPMENT_STATUS.md) — Current scope, completed work, and known limitations
- [`docs/SUPABASE_MIGRATION.md`](./docs/SUPABASE_MIGRATION.md) — Planned post-demo migration path to Supabase
