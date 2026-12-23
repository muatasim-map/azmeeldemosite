# Architecture

## Overview
Azmeel Travels is a Vite + React 19 + TypeScript SPA paired with stateless Node.js API handlers compatible with both local Express (`server.ts`) and Vercel Serverless Functions (`api/assistant/*`).

```text
azmeel-travels/
├── api/assistant/
│   ├── chat.ts              # Vercel Node serverless handler (POST SSE)
│   └── health.ts            # Vercel Node serverless handler (GET)
├── server/assistant/
│   ├── chatHandler.ts       # Shared stateless validation, sanitization, SSE loop
│   ├── geminiService.ts     # @google/genai Interactions API (gemini-3.5-flash-lite)
│   ├── knowledgeProvider.ts # Keyword/AR-synonym/budget retrieval & prompt builder
│   └── rateLimiter.ts       # Best-effort per-instance limiter
├── server.ts                # Local dev/preview Express server + Vite middleware
├── public/
│   ├── images/              # Canonical local travel photography (10 JPEGs)
│   ├── azmeel-logo*.svg     # Brand marks
│   └── favicon.svg          # Site icon
├── src/
│   ├── config/appConfig.ts  # Feature flags, storage keys, chat limits
│   ├── utils/               # Pure helpers (imageCompression, urlAndText)
│   ├── types.ts             # Canonical content & CMS models
│   ├── data/seed.ts         # Default commercial catalog seed
│   ├── repositories/        # ContentRepository, IndexedDbRepository, mediaBlobStore, workspaceMerge
│   ├── context/StoreContext.tsx # Draft/published state & async IndexedDB actions
│   ├── assistant/           # Assistant types & published snapshot builder
│   ├── components/          # Shells, ErrorBoundary, CmsDemoGate, SmartImage, modals, CMS sub-panels
│   └── screens/
│       ├── public/          # A01–A07 public screens (eagerly loaded)
│       └── cms/             # C01–C07 CMS screens (React.lazy code-split)
├── docs/                    # Architecture, data model, deployment, migration docs
├── vercel.json              # Build config & SPA rewrite excluding /api/*
└── vite.config.ts           # Vite + React + Tailwind v4 config
```

## Key Data Flows
- **Public Rendering**: Reads `publicState` from `StoreContext`, hydrated asynchronously from IndexedDB (`azmeel_travels_db`) with immediate seed fallback so first paint is never blank.
- **CMS Editing**: `CmsDemoGate` enforces `VITE_ENABLE_DEMO_CMS !== 'false'` and shows a browser-local demo disclosure. Draft mutations persist debounced to IndexedDB without affecting `publicState` until explicit **Publish Changes**.
- **Media Storage**: User uploads are compressed via `<canvas>` to JPEG `Blob`s stored in IndexedDB `media_blobs`, referenced as `idb-media://<id>`, and resolved to cached object URLs in `SmartImage.tsx`.
- **AI Travel Assistant**: `TravelAssistantWidget` (lazy-loaded inside `ErrorBoundary`) sends `{ message, history, languagePref, knowledge }` to `POST /api/assistant/chat`. `chatHandler.ts` bounds and sanitizes every field before invoking `gemini-3.5-flash-lite` (`thinking_level: 'low'`, `store: false`) over SSE.
