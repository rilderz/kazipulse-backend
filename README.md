# KaziBot — WhatsApp Job Ingestion Bot

Listens to WhatsApp groups, runs every message through a 4-step AI pipeline,
and inserts clean structured jobs into Supabase.

## Architecture

```
WhatsApp group message
  → index.js        (listener + group filter)
  → processor.js    (dedup hash + queue)
  → pipeline.js     (detect → spam → extract → score)
  → database.js     (raw_messages + jobs + ai_processing_logs)
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_SERVICE_KEY, OPENAI_API_KEY
```

### 3. Run database migrations
Paste the SQL from `../supabase/schema.sql` into your Supabase SQL editor.

### 4. Start the bot
```bash
npm start
```

On first run, a QR code will appear in the terminal.
Scan it with WhatsApp (Linked Devices → Link a device).

The session is saved locally so you only scan once.

## Configuration

| Variable | Default | Description |
|---|---|---|
| `ALLOWED_GROUPS` | (empty = all) | Comma-separated group names to monitor |
| `MIN_QUALITY_SCORE` | `40` | Jobs below this score are rejected (0–100) |
| `PROCESSING_CONCURRENCY` | `3` | Parallel AI calls |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model to use (mini is cheapest, good enough) |
| `LOG_LEVEL` | `info` | `debug` for verbose, `error` for quiet |

## Cost estimate (gpt-4o-mini)

Each message uses ~4 AI calls consuming roughly 600–900 tokens total.

At $0.15/1M input tokens:
- 1,000 messages/day ≈ $0.10–0.15/day
- 30,000 messages/month ≈ $3–5/month

## Tuning the pipeline

### Raise the quality bar
Increase `MIN_QUALITY_SCORE` in `.env`. 40 = permissive, 70 = strict.

### Add more groups
Append to `ALLOWED_GROUPS` in `.env`. Names are case-insensitive.

### Skip spam filter for trusted groups
In `pipeline.js`, add a `trustedGroups` check before the spam step.

### Switch to GPT-4o for better extraction
Set `OPENAI_MODEL=gpt-4o` — 5–10x more expensive but noticeably better
at salary extraction and summarisation.

## Production deployment (Railway)

```bash
# Install Railway CLI
npm install -g @railway/cli

railway login
railway init
railway up

# Set env vars
railway variables set SUPABASE_URL=...
railway variables set SUPABASE_SERVICE_KEY=...
railway variables set OPENAI_API_KEY=...
railway variables set ALLOWED_GROUPS=...

# Mount a volume for the session (important — survives redeploys)
# Railway: Settings → Volumes → mount at /app/session
```

> The session volume is critical. Without it, the bot will ask you to
> scan the QR code every time it redeploys.

## Monitoring

Logs write to `./logs/combined.log` and `./logs/error.log`.

Key log lines to watch:
- `Job inserted` — successful pipeline run
- `Duplicate message skipped` — dedup working correctly
- `Message rejected` — check `stage` field to see where it dropped
- `Bot status` — every 5 min, shows queue depth + total tokens used
