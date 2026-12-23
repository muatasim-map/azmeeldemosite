# Implementation Audit — Azmeel Travels / Flyazmeel

**Audit Date:** 2026-12-23  
**Scope:** Full engineering audit of `src/` against all Stitch design artifacts in `design/`.  
**Code Modifications:** None (audit and documentation only).

---

## Executive Summary

The initial implementation delivers a cleanly structured React + TypeScript + Tailwind v4 SPA covering 6 public screens (`A01`–`A06`) and 7 CMS workspaces (`C01`–`C07`) with cohesive visual styling, working client-side filtering/editing, and persistent `localStorage` state.

However, comparing the codebase against the Stitch design artifacts reveals **five critical structural gaps**:

1. **Missing `A07` (Destination Discovery & Top 10 Cities)** screen and route, plus incomplete `A01` homepage (only 6 of 12 Stitch sections implemented).
2. **No Draft vs. Published State Separation**: CMS edits mutate the single live state immediately; `"Unpublished Changes"` leaks onto the public site, `"Archived"` status does not exist, and Preview buttons jump straight to live routes instead of isolated draft previews.
3. **Canonical Seed Dataset Discrepancies**: `seed.ts` has 10 packages instead of 12 (missing Japan Golden Route & AlUla packages), 5 destinations instead of 14 (missing 6 of the Top 10 Cities), and mismatched durations/prices/quote-only flags (`London` displays `SAR 7,200` instead of flexible `Request a Quote`).
4. **Hardcoded UI Data & Routes**: `HomeScreen`, `CustomizedHolidaysScreen`, `PublicShell`, `CmsShell`, `CmsDashboardScreen`, and `parseHash()` contain hardcoded arrays, default `packages` landing route, and hardcoded `'london'` / `'swiss-alpine-explorer'` targets, plus a non-functional `openCreate` prop in `CmsContentManagerScreen`.
5. **Direct `StoreContext` Coupling to `localStorage` & Missing Action Coverage**: Package duplication, archiving, pagination (`Load More` in `A02`/`C04`), row action menus, readiness checklists, and `C06`/`C07` secondary categories are omitted or incomplete.

---

## 1. Screen Coverage Findings

`design/` contains **12 exported HTML files** (`A02`–`A06`, `C01`–`C07`) plus `design/prompt.txt`.
- **`A01` (Commercial Homepage)** does not exist as a standalone `A01___.html` file in `design/`, but its complete 12-section visual layout is reproduced inside `design/C02___Visual_Homepage_Manager.html`.
- **`A07` (Destination Discovery & Top 10 Cities)** has no HTML export in `design/`, but is explicitly linked as `DestinationDiscovery.html` (`A07`) from `A06`, `C01`, `C02`, and `C04`.

| Screen | Design Source | Code Status | Key Deviations vs. Stitch |
| --- | --- | --- | --- |
| **A01** | `C02` Center Preview | **Partial** (`HomeScreen.tsx`) | Implements 6 of 12 sections. Missing sections 6 (Holidays for Every Traveller), 7 (Cruise Holidays), 9 (Top 10 Cities), 10 (Travel Guides), 11 (About Azmeel), 12 (Direct Assistance). Shortcuts & Special Offers are hardcoded locally instead of store-driven. Default app route opens `A02` (`packages`), not `A01` (`home`). |
| **A02** | `A02___Holiday_Packages_Listing.html` | **Partial** (`PackagesListingScreen.tsx`) | Core filters/sort work, but seed only has 7 non-cruise published packages (missing Japan & AlUla). No `Load More` pagination (6 initial + 3 reveal). London card displays `SAR 7,200` instead of Quote-Only (`Request a Quote`). Direct Assistance strip omitted above footer. |
| **A03** | `A03___Holiday_Package_Details__Switzerland_.html` | **Substantial** (`PackageDetailScreen.tsx`) | Matches title row, gallery, quick info strip, overview, highlights, day-by-day accordion, inclusions/exclusions, travel info, sticky quote panel, and related packages. Missing optional quote-only price header mode; invalid slug silently falls back to Switzerland. |
| **A04** | `A04___Universal_Travel_Service__Flights_.html` | **Substantial** (`ServiceDetailScreen.tsx`) | Matches hero, intro, editorial notice, categories, offerings, checklist, 3-step process, FAQs, related services, and assistance strip. Missing Section 07 (Seasonal Promotions). Does not enforce `service.pageActive === false` on direct URL access. |
| **A05** | `A05___Customized_Holiday_Packages.html` | **Substantial** (`CustomizedHolidaysScreen.tsx`) | Interactive style selector, 5 customizable elements, full brief form, inspiration, and FAQs implemented. Missing Section 04 (Popular Destinations to Customize cards) and Section 06 (3-Step Process); style/inspiration lists are hardcoded. |
| **A06** | `A06___Universal_Destination_Details__London_.html` | **Substantial** (`DestinationDetailScreen.tsx`) | Matches hero, quick info bar, overview/why visit, neighbourhoods, attractions, experiences, seasons, packages, practical info, and related destinations. Missing Section 10 (Customized Holiday Promotion) & Section 11 (Direct Customer Assistance strip), plus link to `A07`. |
| **A07** | Referenced in `A06`, `C01`, `C02`, `C04` | **Missing** | No screen component or route (`destinations` / `top-cities`). Top 10 Cities only appears as a CMS filter tab in `C04`. |
| **C01** | `C01___CMS_Dashboard.html` | **Partial** (`CmsDashboardScreen.tsx`) | Metrics strip diverges from C01 (shows `Customer Inquiries` instead of `Published Destinations: 14` & `Homepage Sections: 11/12`). `Needs Attention` derives from partial seed; `Website Management Overview` missing `Dedicated Page` vs `Homepage Visibility` matrix columns. |
| **C02** | `C02___Visual_Homepage_Manager.html` | **Partial** (`CmsHomepageManagerScreen.tsx`) | Manages 6 sections instead of 12. Missing searchable package picker in right inspector (`Selected Package List`), `View All` link config, and per-section adaptive inspector panes. |
| **C03** | `C03___Hero___Seasonal_Campaign_Manager.html` | **Partial** (`CmsHeroManagerScreen.tsx`) | Supports campaign list, filter, banner preview, image modal, and config. Missing Mode A vs Mode B (`Editable Campaign` vs `Designed Artwork`) switcher, `Published vs Draft Version Bar`, expandable full-width preview modal, and unsaved changes warning modal. |
| **C04** | `C04___Universal_Content_Manager.html` | **Partial** (`CmsContentManagerScreen.tsx`) | Supports table/grid toggle, search/filter, bulk status, quick edit drawer, and media modal. Missing operational summary strip (`All 10 / Published 9 / Drafts 1 / Needs Attention 2 / Archived 0`), presets, column visibility, pagination, `Archive` & `Duplicate` actions, and drawer tabs (`Readiness`, `Usage`, `Activity`). `openCreate` prop is a no-op. |
| **C05** | `C05___Package___Itinerary_Editor.html` | **Partial** (`CmsPackageEditorScreen.tsx`) | Strong day-by-day CRUD and duration match strip. Missing `Accommodation & Transport` and `Travel Information` and `Related Content` editor sections (7 of 10 sections), `Cruise-specific` fields, `Publication Readiness` checklist panel, `Website Usage` list, and `Live Draft Preview Modal`. |
| **C06** | `C06___Universal_Page_Content_Editor.html` | **Partial** (`CmsPageEditorScreen.tsx`) | Checklist CRUD, hero, intro, FAQs, SEO work. Missing `Page Overview & Visibility`, `Available Assistance Categories`, `Application Process`, `Important Information`, and `Contact Assistance` editor sections, plus `Expanded Public Page Preview Modal` and `Content Readiness` score. |
| **C07** | `C07___Navigation___Website_Settings.html` | **Partial** (`CmsSettingsScreen.tsx`) | Navigation order/visibility, Service Availability matrix, and General/SEO tabs work well. Missing dedicated left-menu separation for Branding Assets, Corporate Login, and Footer & Social Links editing fields. |

---

## 2. Visual Fidelity & Responsiveness

### Design System & Visual Parity
- **Color Palette & Surface Hierarchy:** `src/index.css` faithfully preserves the Stitch token palette (`#1A438B` Brand Navy, `#0E2247` Deep Navy, `#F58A27` Warm Orange, `#0E7490` Travel Teal, `#F4F6FA` Surface, `#FFFFFF` Elevated Card, `#CBD5E1` Borders).
- **Typography & Iconography Divergence:** Stitch HTML exports specify `"Inter"` + `Material Symbols Outlined` via Google Fonts. The app configures `"Plus Jakarta Sans"` (display), `"DM Sans"` (body), and `"JetBrains Mono"` (`tabular-nums`) in `index.html` and `src/index.css`, paired with `lucide-react` icons. Visual hierarchy, contrast, and spacing remain cohesive, though icon weights and letter shapes differ slightly from Stitch mockups.
- **Shared Brand Assets & Photography:** `public/azmeel-logo.svg`, `public/azmeel-logo-light.svg`, and `public/azmeel-logo-white.svg` provide crisp inline-extracted brand vectors across light headers and dark sidebars/footers. Photography renders through `SmartImage.tsx` using Stitch-sourced CDN URLs with clean aspect ratios (`16/10` on listing cards, `16/9` on banners).
- **Desktop Layout Fidelity (`>=1280px`):** `A03`, `A04`, `A05`, and `A06` reproduce Stitch sticky sidebars, card elevations, hero gradient scrims, and day-by-day accordions cleanly. `A02` matches the sidebar + 3-column grid structure (`lg:col-span-3` / `lg:col-span-9`), while CMS screens reproduce the fixed 240px/64px collapsible dark navy rail (`CmsShell.tsx`) and white workspaces.

### Responsiveness Findings (`<1280px`)
- **CMS 3-Panel Viewport Clipping (`<1024px`):** `CmsHomepageManagerScreen.tsx` (line 35/78), `CmsHeroManagerScreen.tsx` (line 61/91), `CmsPackageEditorScreen.tsx` (line 86), and `CmsPageEditorScreen.tsx` (line 69/102) all apply `h-screen overflow-hidden` on the root wrapper and `grid-cols-1 lg:grid-cols-12 overflow-hidden` on the 3-panel container. Below the `lg` (`1024px`) breakpoint, stacked columns lose outer scroll and can clip or squash the center/right panels inside narrow tablet or mobile viewports.
- **Public Navbar Breakpoint:** `PublicShell.tsx` switches from desktop nav links to the mobile hamburger drawer at `xl` (`1280px`), leaving `1024px–1279px` tablets using the mobile drawer despite sufficient horizontal space for concise nav items.
- **Sticky Offsets:** `PackagesListingScreen.tsx` (`lg:top-[128px]`) aligns cleanly beneath the sticky `PublicShell` header on desktop, while horizontal chip strips (`overflow-x-auto`) prevent pill wrapping on small screens.

---

## 3. Prioritized Issue Register

### P0 — Critical

| ID | Affected Screen / File | Current Behavior | Expected Behavior | Recommended Correction | Dependencies | Complexity |
| --- | --- | --- | --- | --- | --- | --- |
| **ISS-001** | `src/context/StoreContext.tsx`, `src/types.ts`, `C01`–`C07` | CMS edits immediately mutate the single state object read by public screens; `'Unpublished Changes'` items appear live on public pages (`status !== 'Draft'`). | Strict separation between `draft` and `published` state; saving drafts never alters public pages until explicit **Publish Changes**. | Introduce dual-snapshot or `draft`/`published` record envelopes in repository + `previewMode` state for isolated draft preview modals. | `types.ts`, `StoreContext.tsx`, all screens | High |
| **ISS-002** | `src/App.tsx`, `src/screens/public/` | `A07` (Destination Discovery & Top 10 Cities) has no component or route. | Dedicated `A07` public screen (`#/destinations`) showcasing regions, Countries & Cities directory, and ordered Top 10 Cities, linked from `A01`, `A06`, `C01`, `C02`. | Create `DestinationDiscoveryScreen.tsx`, add `'destinations'` to `ScreenId`, and link from `PublicShell`, `HomeScreen`, and `DestinationDetailScreen`. | `seed.ts` (14 destinations), `App.tsx` | Medium |
| **ISS-003** | `src/data/seed.ts` | Seed contains 10 packages (missing Japan & AlUla), 5 destinations (4 top cities), and 6 homepage sections; prices/nights conflict with `A02`/`C04`/`C01`. | Canonical dataset: 9 published holiday packages + 2 published cruises + 1 draft = 12 packages; 14 published destinations (Top 10 Cities + 4 regions); 12 homepage sections; quote-only flag on London. | Expand `seed.ts` to match canonical entities (`showPrice?: boolean`, `isArchived?: boolean`, 10 Top Cities, 12 homepage sections). | `types.ts`, `HomeScreen.tsx` | Medium |
| **ISS-004** | `src/screens/public/HomeScreen.tsx`, `src/context/StoreContext.tsx` | Default hash fallback opens `packages` (`A02`) instead of `home` (`A01`); `HomeScreen` only renders 6 sections and hardcodes service shortcuts & special offers locally. | Empty hash opens `A01` (`home`); `HomeScreen` renders all 12 CMS-configured sections driven strictly by store records. | Change `parseHash()` default to `'home'`; implement sections 6–12 in `HomeScreen` using store data. | `seed.ts` (12 sections), `StoreContext.tsx` | Medium |

### P1 — Important

| ID | Affected Screen / File | Current Behavior | Expected Behavior | Recommended Correction | Dependencies | Complexity |
| --- | --- | --- | --- | --- | --- | --- |
| **ISS-005** | `src/screens/cms/CmsContentManagerScreen.tsx`, `src/App.tsx` | `openCreate` prop is a no-op (`if (openCreate) {}`), so Dashboard "Create New Package" does not open creation; missing Duplicate, Archive, Readiness/Usage/Activity tabs, and pagination. | Clicking Create New Package immediately opens a new draft; `C04` supports Duplicate, Archive/Restore, operational summary strip filters, drawer tabs, and pagination. | Replace `openCreate` no-op with `useEffect` or dedicated action handler; add `archived` status, `duplicatePackage`, operational filter strip, and drawer tabs. | `types.ts`, `StoreContext.tsx` | Medium |
| **ISS-006** | `src/context/StoreContext.tsx`, `src/screens/public/ServiceDetailScreen.tsx`, `src/components/PublicShell.tsx` | `cmsModule` is not encoded in URL hash (lost on browser refresh); `ServiceDetailScreen` ignores `pageActive === false`; invalid slugs silently render Switzerland/London/Flights. | Encode `cmsModule` in URL (`#/cms-content/cruises`); show unavailable/not-found state when `pageActive === false` or slug is unknown. | Extend `parseHash()` for `#/cms-content/:module` and add clean NotFound/Unavailable fallback UIs in detail screens. | `StoreContext.tsx`, detail screens | Low |
| **ISS-007** | `src/screens/cms/CmsPackageEditorScreen.tsx`, `src/screens/cms/CmsPageEditorScreen.tsx`, `src/screens/cms/CmsHeroManagerScreen.tsx` | Missing `C05` sections (Accommodation/Transport, Travel Info, Related Content, Cruise fields, Readiness checklist, Draft Preview Modal), `C06` sections (Process, Categories, Important Info, Expanded Modal), and `C03` Mode A/B switcher & modals. | Full section parity and isolated Draft Preview modals in `C03`, `C05`, and `C06` so editors preview unpublished changes without affecting public visitors. | Add remaining section forms, readiness calculators, and isolated preview modals reading draft state. | `ISS-001` (draft state) | High |
| **ISS-008** | `src/screens/public/PackagesListingScreen.tsx`, `src/screens/public/DestinationDetailScreen.tsx`, `src/screens/public/ServiceDetailScreen.tsx`, `src/screens/public/CustomizedHolidaysScreen.tsx` | `A02` lacks `Load More` pagination, quote-only card layout (`Request a Quote`), and Direct Assistance strip; `A04` lacks Section 07 Seasonal Promotions; `A05` lacks Section 04 Popular Destinations & Section 06 3-Step Process; `A06` lacks Sections 10–11. | Match all public sections and flexible `showPrice` rendering from the Stitch specs. | Add `showPrice` conditional rendering in `A02`/`A03`, 6+3 `Load More` in `A02`, and missing sections in `A04`/`A05`/`A06`. | `ISS-003` (`showPrice` in seed) | Medium |
| **ISS-009** | `src/context/StoreContext.tsx` | Persistence (`localStorage`) is embedded directly inside `StoreContext.tsx` with no schema versioning (`v1` key only) or repository abstraction. | Provider-independent `StorageRepository` interface (`LocalStorageRepository` now, `SupabaseRepository` later) with versioned migrations and safe merge/recovery. | Extract `src/repositories/` layer and inject into `StoreContext`. | None | Medium |
| **ISS-014** | `CmsHomepageManagerScreen.tsx`, `CmsHeroManagerScreen.tsx`, `CmsPackageEditorScreen.tsx`, `CmsPageEditorScreen.tsx` | Root containers apply `h-screen overflow-hidden` and `overflow-hidden` on 3-panel grids at all breakpoints, clipping/compressing stacked columns on `<1024px` viewports. | Fixed viewport height and internal panel scrolling apply only on `lg:` (`lg:h-screen lg:overflow-hidden`), allowing natural vertical page scroll on mobile and tablet. | Scope `h-screen overflow-hidden` to `lg:h-screen lg:overflow-hidden` across all four CMS workspace editors. | None | Low |

### P2 — Enhancement

| ID | Affected Screen / File | Current Behavior | Expected Behavior | Recommended Correction | Dependencies | Complexity |
| --- | --- | --- | --- | --- | --- | --- |
| **ISS-010** | `src/screens/cms/CmsSettingsScreen.tsx` | General Settings collapses Branding, Contact, Corporate Login, Footer/Social Links, and SEO into 2 cards and lacks Footer/Social input fields. | Dedicated left-nav sub-sections matching `C07` categories 1–8 including editable footer copyright and social links. | Expose `settings.socialLinks` and `settings.footerCopyright` inputs in `C07`. | None | Low |
| **ISS-011** | `src/screens/cms/CmsContentManagerScreen.tsx` | Media Library tab is read-only (`addMediaAsset` exists in `StoreContext` but has no UI trigger). | Allow adding/registering new media URLs or metadata in Media Library and deleting unused assets. | Wire "Add Media Asset" modal in `C04` Media module and `MediaLibraryModal`. | None | Low |
| **ISS-012** | `src/screens/cms/CmsHomepageManagerScreen.tsx` | `C02` right inspector edits title/subtitle/maxItems/visibility but lacks searchable package picker for `Popular Holiday Packages` and `View All` link configuration. | Searchable package selector to curate featured packages on `A01` in exact order. | Add `featuredPackageIds` array to `HomepageSection` and searchable picker in `C02`. | `types.ts`, `HomeScreen.tsx` | Medium |
| **ISS-013** | `src/screens/cms/CmsDashboardScreen.tsx`, `src/screens/public/CustomizedHolidaysScreen.tsx` | Submitted customer inquiries (`state.inquiries`) have no CMS inbox view (Dashboard card redirects to `customized`). | Dedicated Inquiries view or drawer inside `C01` / `C04` so admins can inspect submitted quote/custom trip requests. | Add Inquiries list modal or module in `CmsContentManagerScreen`. | None | Low |

---

## 4. Verification Results Observed

Executed during this audit:
- `npm run lint` (`tsc --noEmit`): **Passed** with exit code `0`, zero TypeScript errors.
- `npm run build` (`vite build`): **Passed** in 406ms (`dist/index.html`, CSS 79.47 kB, JS 808.74 kB; note Vite chunk >500 kB warning due to single bundle without route code-splitting).
- **Automated Browser / E2E Testing**: Not executed in this environment (`chromium`, `google-chrome`, `firefox`, and `playwright` binaries are not installed in the sandbox). Runtime behaviors documented above are verified via source code inspection.
