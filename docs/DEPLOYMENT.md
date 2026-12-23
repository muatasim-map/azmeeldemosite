# Deployment & Export Guide

Follow this checklist to move **Azmeel Travels** from Google AI Studio to local development (Antigravity), GitHub, and Vercel.

## 1. Export Project ZIP from AI Studio
Download the project ZIP from Google AI Studio and extract it to a clean local folder.

## 2. Open in Antigravity
Open the extracted folder (`azmeel-travels-portal`) in Antigravity.

## 3. Install Dependencies
```bash
npm install
```

## 4. Configure Local Environment Variables
```bash
cp .env.example .env
```
Edit `.env`:
```env
GEMINI_API_KEY="your-real-gemini-api-key"
AI_ASSISTANT_ENABLED="true"
VITE_ENABLE_DEMO_CMS="true"
APP_URL="http://localhost:3000"
```
Never commit `.env` and never prefix `GEMINI_API_KEY` with `VITE_`.

## 5. Run Locally
```bash
npm run dev
```
Visit `http://localhost:3000`. This runs both the Vite frontend and local `/api/assistant/*` routes.

## 6. Verify Type Checking & Production Build
```bash
npm run lint
npm run build
```
Both commands must succeed cleanly before pushing.

## 7. Push to GitHub
```bash
git init
git add .
git commit -m "Initial export: Azmeel Travels portal and demo CMS"
git branch -M main
git remote add origin https://github.com/<your-org>/<your-repo>.git
git push -u origin main
```
Confirm `.env` is **not** staged (`git status`). `.gitignore` excludes `.env*` and `data/` automatically.

## 8. Import Repository into Vercel
1. Open Vercel → **Add New Project**.
2. Select your GitHub repository.
3. Verify settings (auto-detected from `vercel.json`):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

## 9. Configure Vercel Environment Variables
Under **Project Settings → Environment Variables**, add:
| Variable | Value | Scope |
| --- | --- | --- |
| `GEMINI_API_KEY` | Your Gemini API key | Production, Preview |
| `AI_ASSISTANT_ENABLED` | `true` (or `false` to disable) | Production, Preview |
| `VITE_ENABLE_DEMO_CMS` | `true` (or `false` to hide demo CMS) | Production, Preview |

Redeploy after adding or changing environment variables.

## 10. Verify Deployed Website & Serverless Endpoints
1. Open the Vercel URL and verify homepage images load from `/images/*.jpg`.
2. Open `https://<your-vercel-url>/api/assistant/health`:
   - Expect HTTP `200` with `{ "configured": true, "enabled": true, "model": "gemini-3.5-flash-lite", "thinkingLevel": "low", "mode": "demo-client-context" }`.
   - Without `GEMINI_API_KEY`, expect `"configured": false` and `POST /api/assistant/chat` returning HTTP `503 NOT_CONFIGURED`.
3. Open the **Azmeel AI** widget and send an English and Arabic test query.
4. Click **CMS Demo** in the top utility bar to confirm the disclosure modal appears and IndexedDB saves changes across reloads.

## 11. Understand Demo Limitations Before Sharing
- Each visitor's CMS edits, uploaded images, and submitted inquiries are stored **only inside their own browser (IndexedDB)**.
- Use **Portable Workspace & Media Backup** in CMS Settings to move content between browsers.
- CMS Demonstration Mode is **not** production authentication — set `VITE_ENABLE_DEMO_CMS=false` if you want a public-only link.
- In-memory rate limiting on `/api/assistant/chat` is best-effort per serverless instance.

## 12. Future Supabase Migration
After client approval of the demo, follow [`docs/SUPABASE_MIGRATION.md`](./SUPABASE_MIGRATION.md) to introduce Postgres persistence, Supabase Auth, Storage, and authoritative server-side AI catalog retrieval.
