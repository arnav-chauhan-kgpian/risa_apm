# FestPulse Production Deployment Guide

## Architecture
- **Frontend & Serverless API:** Next.js 14 App Router on **Vercel**
- **Database:** **Supabase PostgreSQL** (server-side access via `SUPABASE_SERVICE_ROLE_KEY`)
- **AI Inference:** **Groq** (`https://api.groq.com/openai/v1/chat/completions`, default model `openai/gpt-oss-20b`)

All secrets are stored server-side in Vercel Environment Variables. Reviewers never enter API keys or log in.

---

## Step 1: Supabase PostgreSQL Setup
1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste [20250101000000_create_festpulse_schema.sql](supabase/migrations/20250101000000_create_festpulse_schema.sql), and click **Run**.
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY`

---

## Step 2: Groq API Key
1. Create a key at [console.groq.com](https://console.groq.com).
2. Copy the key → `GROQ_API_KEY`.
3. Set `GROQ_MODEL=openai/gpt-oss-20b`.

---

## Step 3: Vercel Production Deployment (Private GitHub Repo)
1. Go to [vercel.com](https://vercel.com) → **Add New → Project**.
2. Select **Continue with GitHub** and authorize the Vercel GitHub App to access your private repository (`arnav-chauhan-kgpian/risa_apm`).
3. Import `arnav-chauhan-kgpian/risa_apm`.
4. Under **Environment Variables** (Production & Preview), add:
   - `GROQ_API_KEY` = `<your-groq-api-key>`
   - `GROQ_MODEL` = `openai/gpt-oss-20b`
   - `SUPABASE_URL` = `<your-supabase-project-url>`
   - `SUPABASE_SERVICE_ROLE_KEY` = `<your-supabase-service-role-key>`
   - `APP_SESSION_SECRET` = `<random-32-char-string>`
   *(Do NOT add `NEXT_PUBLIC_` to any secret!)*
5. Click **Deploy**.

---

## Step 4: Verify Production Health
Once deployed, open:
- `https://<your-vercel-domain>/api/health` → should return `"status": "ok"`, `"database": "connected"`, `"ai_configured": true`, `"ai_model": "openai/gpt-oss-20b"`.
- `https://<your-vercel-domain>` in an Incognito window → should open directly to the FestPulse Overview Dashboard with zero login or API key prompts.
