# Azmeel AI Travel Assistant Integration

Add a genuinely functional, streaming, CMS-aware AI travel consultant across the public Azmeel Travels website (`A01`–`A07`), powered server-side by `gemini-3.5-flash-lite`, complete with bilingual English/Arabic support, server-validated recommendation cards, strict safety guardrails, and dedicated management controls inside `C07 Navigation & Website Settings`.

## User Review & Critical Decisions

> [!IMPORTANT]
> Your four confirmed choices from planning are locked in below and will override earlier defaults from the initial brief.

- **Header Controls & Floating Launcher**: Move the **CMS** entry button into the top utility/navigation bar alongside **Corporate Login**, and remove the floating bottom-right CMS button so the bottom-right corner belongs exclusively to the floating **Azmeel AI** launcher.
- **Model & Thinking Level**: Run `gemini-3.5-flash-lite` on the server using `thinking_level: "low"` for fast, responsive streaming conversations.
- **Bilingual Language Experience**: Auto-detect English or Arabic on every message and provide a quick **Auto / EN / AR** switch inside the chat header. Arabic replies render with RTL text direction and right alignment without converting the website chrome to RTL.
- **Structured Card Placement**: Display server-validated package, destination, service, and assistance cards cleanly underneath each streamed reply rather than embedding raw cards mid-sentence.

> [!NOTE]
> The server reads `GEMINI_API_KEY` solely from environment secrets. If no valid key is present at runtime, the assistant returns a clear, honest service-unavailable state with direct human-advisor contact actions rather than simulated replies.

---

## 1. Overview & Core Concept

- **What It Does**: Gives prospective travelers a conversational digital travel consultant that understands Azmeel's live published catalogue—packages, cruises, quote-only itineraries, day-by-day plans, inclusions/exclusions, destinations, seasonal offers, travel services, FAQs, and office contacts—and recommends verified options with direct navigation and inquiry actions.
- **Target Audience**: Families, couples, groups, and solo travelers exploring international holidays from Saudi Arabia (`Jubail · Dammam · Khobar`), plus Azmeel staff managing assistant copy and knowledge scope inside `C07`.
- **Key Value**: Bridges passive catalogue browsing and human travel-desk consultation without introducing live booking, payment capture, vector databases, or a separate CMS screen.

---

## 2. User Experience & Visual Design

- **Header Update (`PublicShell`)**:
  - Add a clean **Corporate Login** link (using the CMS-configured `corporateLoginUrl` with safe scheme validation) and a compact **CMS** button in the top navy utility bar next to phone/WhatsApp so the main CMS-managed navigation stays spacious and uncluttered.
  - Remove the previous floating bottom-right CMS pill.
- **Floating Launcher & Expandable Chat Drawer**:
  - Anchored bottom-right (`bottom-5 right-5`), styled in Azmeel brand navy (`#0E2247`), crisp white surface (`#FFFFFF`), subtle `#E2E8F0` hairline borders, and warm orange (`#F58A27`) accents—no generic purple/neon chatbot gradients.
  - Typography preserves `Plus Jakarta Sans` headings, `DM Sans` body copy, and `JetBrains Mono` tabular pricing (`SAR ...`).
  - Header controls include assistant display name, availability subtitle, **Auto / EN / AR** language switcher, **Clear Conversation**, **Minimize**, and **Close**.
  - Full-height responsive mobile sheet on small screens; floating `400px × 600px` panel on desktop with smooth open/close transitions and reduced-motion support.
- **Key User Flows**:
  1. **Zero-State Welcome**: Displays the CMS-configured welcome message and clickable suggested starters dynamically filtered to the currently published catalogue (never advertising paused services or draft packages).
  2. **Natural Multi-Turn Discovery**: Customer asks about budget in SAR, destination, duration, party type, or a specific itinerary day (e.g., *"What happens on Day 2?"*). Typing indicators appear immediately, followed by live streamed prose.
  3. **Validated Rich Cards**: Once streaming completes, matching **Package Cards** (image, title, duration, published price or *Request a Quote*, **View Package**, **Enquire Now**), **Destination Cards** (image, name, brief highlight, **Explore Destination**), **Service Cards** (title, summary, **Learn More**), and **Assistance Actions** (**WhatsApp**, **Call Azmeel**, **Customized Holidays**, **Contact Advisor**) appear cleanly beneath the message.
  4. **Graceful Error Recovery**: Missing API credentials, rate limits, quota exhaustion, timeouts, or network errors display an inline warning card with a **Retry** action and direct WhatsApp/phone consultant buttons.
  5. **C07 AI Travel Assistant Settings**: A new tab inside existing `C07 Navigation & Website Settings` lets employees toggle the assistant on/off, customize display name, welcome message, suggested starters, human handoff message, allowed published knowledge categories, and default preferred language (`Auto`, `English`, `Arabic`)—all strictly isolated under the existing draft/publish workflow.
- **Interactive Feedback & Accessibility**:
  - Keyboard Escape to close, accessible labels, focus-visible outlines, `dir="rtl"` and right-alignment applied strictly to Arabic message bubbles, subtle streaming cursor while tokens arrive, and automatic scroll-to-latest behavior.

---

## 3. Key Product Decisions & Trade-Offs

- **Single-Pass Streaming with Server-Buffered Recommendation Trailer**
  - *Chosen Approach*: One `ai.interactions.create` stream emits natural conversational text followed by a compact delimited entity-ID reference block. The server buffers any potential trailing delimiter so raw markup never flashes in the UI, validates every ID against the live published snapshot, and emits a final structured `meta` event with rich card payloads.
  - *Why*: Delivers sub-second perceived speed with half the API cost of a two-step LLM call while making it impossible for the model to invent prices, images, routes, or unpublished items.
  - *Alternatives Considered*: Two serial Gemini calls (slower, double token cost) or raw JSON-only response mode (sacrifices true token-by-token streaming).
- **Lightweight Keyword/Intent Retrieval Instead of Vector Search**
  - *Chosen Approach*: A dedicated, provider-independent `KnowledgeRetriever` scores and selects only relevant published packages, itineraries, destinations, offers, services, and FAQs per turn (capped compact context budget).
  - *Why*: For Azmeel's curated catalogue, deterministic retrieval is faster, cheaper, zero-dependency, and guarantees exact itinerary-day recall without embeddings infrastructure.
- **Authoritative Published-Only Boundary (Future Supabase Ready)**
  - *Chosen Approach*: Public screens transmit only the filtered published snapshot (`publicState`—stripped of drafts, archived records, unpublished edits, private inquiries, and internal fields) behind a clean `KnowledgeProvider` interface.
  - *Why*: Reflects CMS publishes immediately during local development while allowing a single server-side swap to restricted Supabase Postgres views later with zero UI refactoring.
- **Cost-First Abuse Protection & Stateless Memory**
  - *Chosen Approach*: Session-only history held in React memory (never persisted by default), `store: false` on Gemini interactions, capped message length and turn history window, per-client sliding-window rate limiting, daily server request cap, duplicate in-flight request protection, and compact server response limits.
  - *Why*: Protects the `GEMINI_API_KEY` quota on a public travel portal while preserving visitor privacy.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Flow

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Public Website (A01–A07)                                                │
│  ┌──────────────────────┐   ┌────────────────────────────────────────┐  │
│  │ PublicShell Header   │   │ Floating Azmeel AI Widget              │  │
│  │ · Corporate Login    │   │ · Launcher (bottom-right)              │  │
│  │ · CMS Button         │   │ · Chat Panel + Auto/EN/AR Toggle       │  │
│  └──────────────────────┘   │ · Stream Renderer (RTL-aware)          │  │
│                             │ · Validated Package/Dest/Service Cards │  │
│                             └───────────────────┬────────────────────┘  │
└─────────────────────────────────────────────────┼───────────────────────┘
                                                  │ POST /api/assistant/chat (SSE)
                                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Express + Vite Server Runtime (server.ts)                               │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ Guardrails & Cost Controls                                       │   │
│  │ · Origin/payload checks · Max length · History cap               │   │
│  │ · Rate limit + daily quota cap · Duplicate in-flight blocker     │   │
│  └───────────────────────────────┬──────────────────────────────────┘   │
│                                  ▼                                      │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ Published Knowledge Provider (replaceable for Supabase later)    │   │
│  │ · Strips drafts, archived, unpublished changes, private data     │   │
│  │ · Respects C07 allowed knowledge categories                      │   │
│  │ · Scores relevant packages, days, destinations, offers, services │   │
│  └───────────────────────────────┬──────────────────────────────────┘   │
│                                  ▼                                      │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ Gemini Service (@google/genai · server-only GEMINI_API_KEY)      │   │
│  │ · ai.interactions.create · model: gemini-3.5-flash-lite          │   │
│  │ · thinking_level: "low" · stream: true · store: false            │   │
│  │ · Validates emitted entity IDs & builds authoritative card DTOs  │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│ Azmeel CMS (C07 Navigation & Website Settings)                          │
│  · New "AI Assistant" tab (no 8th workspace)                            │
│  · Draft/Publish isolated settings stored in existing workspace store   │
│  · Enable/disable, name, welcome, starters, handoff, categories, lang   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State Additions

- **Assistant Settings (`AssistantSettings` inside `SiteSettings`)**:
  - `enabled: boolean`
  - `displayName: string` (default: `"Azmeel AI"`)
  - `welcomeMessage: string`
  - `suggestedStarters: string[]`
  - `handoffMessage: string`
  - `preferredLanguage: 'auto' | 'en' | 'ar'`
  - `allowedCategories: { packages: boolean; cruises: boolean; destinations: boolean; services: boolean; offers: boolean; guides: boolean; faqs: boolean; contact: boolean }`
- **Session Conversation State (React Memory Only)**:
  - Stores current-tab messages (`id`, `role`, `text`, `dir`, `cards`, `actions`, `error`, `timestamp`), selected language override (`auto` | `en` | `ar`), streaming flag, and open/minimized UI state. Cleared on **Clear Conversation** or page reload.
- **Validated Card Contracts**:
  - Server returns typed reference DTOs (`PackageCardData`, `DestinationCardData`, `ServiceCardData`, `AssistanceActionType`) derived strictly from the published knowledge catalogue—never raw model URLs, images, or prices.

### Security & Safety Safeguards

- **Server-Only Credentials & Zero CMS Mutation**: `GEMINI_API_KEY` stays strictly in `process.env` on the Express server, with no browser exposure, no API-key UI fields, and no write/publish/archive permissions granted to the assistant.
- **Untrusted Input & Output Validation**: User prompts and retrieved CMS snippets are fenced as untrusted data with explicit refusal rules against prompt overrides, live-booking claims, visa guarantees, passport/payment collection, and leaking internal instructions; every outbound card URL, image, and price is resolved server-side from verified published records, and dynamic links validate `http:`/`https:` schemes safely.
- **Rate Limits & Honest Failure Modes**: Per-client rate limits, daily usage caps, message length limits, and `store: false` protect quota and privacy, while upstream key/quota/network failures propagate cleanly as structured SSE errors for the retry UI.

### Verification & Documentation Plan

- Run `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) after implementation, plus verify `/api/assistant/chat` SSE behavior and live runtime compilation with `restart_dev_server`.
- Update `AGENTS.md`, `docs/ARCHITECTURE.md`, and `docs/SUPABASE_MIGRATION.md` with the AI assistant architecture, endpoint contract, and future server-side Supabase retrieval migration notes.
- Note clearly in the final summary that live Gemini replies depend on `GEMINI_API_KEY` being configured in **Settings > Secrets**.
